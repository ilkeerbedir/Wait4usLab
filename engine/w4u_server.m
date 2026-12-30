function w4u_server()
%W4U_SERVER  Runs the code of Wait4usLab. Works in MATLAB (R2019a or newer) and in GNU Octave.
%   One process stays open. It waits for req-<n>.txt in its start folder and answers in res-<n>.txt.
%   A request has records separated by char(30) and fields separated by char(31):
%     op, job folder, image file, names of the user's files, 1 when everything has to be cleared
%     setup, script, call, names, expressions, figure, 1 when the expressions need the setup   (one record per test)
%   Lists inside a field are separated by char(29). The answer has one JSON text per line and ends with END.
  S = struct();
  S.home = pwd;
  S.oct = exist('OCTAVE_VERSION', 'builtin') ~= 0;
  S.path = path;
  if S.oct, prepare_octave(); end
  S.warn = warning;
  reset_all(S);
  run_code('x = 1;'); evalin('base', 'clear all'); % the first call is slow, so it happens before anyone waits
  put(fullfile(S.home, 'ready.txt'), about(S), 'w');

  n = 1; quiet = 0; beat = ''; missed = 0; f = request_file(S, n);
  while true
    fid = open_file(f, 'r', S.oct);
    if fid < 0
      % looking for a file costs almost nothing, so the engine stays quick even after a long pause
      quiet = quiet + 1;
      if quiet < 4000, pause(0.005); else, pause(0.02); end
      if mod(quiet, 1000) == 0
        % the app changes alive.txt every few seconds, without it this process would stay open for ever
        now_ = take(fullfile(S.home, 'alive.txt'), S.oct);
        if strcmp(now_, beat), missed = missed + 1; else, missed = 0; beat = now_; end
        if missed > 4, return, end
      end
      continue
    end
    txt = fread(fid, [1 Inf], '*char'); fclose(fid);
    r = fullfile(S.home, sprintf('res-%d.txt', n));
    n = n + 1; quiet = 0; missed = 0; f = request_file(S, n);
    rec = cut(txt, 30); head = cut(rec{1}, 31);
    if strcmp(head{1}, 'quit'), return, end
    files = list(head{4}); full = strcmp(head{5}, '1');
    for k = 2:numel(rec)
      try
        reset_run(S, files, full);
        if ~strcmp(pwd, head{2}), cd(head{2}); end
        line = work(S, head, cut(rec{k}, 31), k - 1);
      catch e
        line = ['{"t":' sprintf('%d', k - 1) ',"broken":' q(e.message) '}'];
      end
      put(r, line, 'a');
    end
    cd(S.home); % the app deletes the job folder as soon as it reads END
    put(r, 'END', 'a');
    try
      reset_run(S, files, full);
    catch
    end
  end
end

function f = request_file(S, n)
  f = fullfile(S.home, sprintf('req-%d.txt', n));
end

function line = work(S, head, t, k)
%WORK  One test, or one run: prepare, run, look at the result.
  setup = t{1}; script = t{2}; call = t{3}; names = list(t{4}); exprs = list(t{5}); fig = t{6}; needed = '';
  if strcmp(t{7}, '1'), needed = setup; end
  if ~isempty(setup), evalin('base', setup); end
  t0 = tic;
  err = []; out = '';
  if ~isempty(script), [out, err] = run_code(script); end
  if isempty(err) && ~isempty(call), [o2, err] = run_code(call); out = [out o2]; end
  ms = toc(t0) * 1000;

  cutoff = 200000; long = numel(out) > cutoff;
  if long, out = out(1:cutoff); end
  line = ['{"t":' sprintf('%d', k) ',"ms":' sprintf('%.1f', ms) ',"long":' tf_(long) ',"out":' q(out) ',"err":' err_json(err)];

  if strcmp(head{1}, 'run')
    line = [line ',"vars":' all_vars()];
  else
    got = cell(1, numel(names)); want = got;
    for i = 1:numel(names)
      if evalin('base', ['exist(''' names{i} ''', ''var'')']) == 1
        got{i} = [q(names{i}) ':' dump(evalin('base', names{i}), 100000)];
      else
        got{i} = [q(names{i}) ':null'];
      end
      want{i} = [q(names{i}) ':' dump(value_of(needed, exprs{i}), 100000)];
    end
    line = [line ',"vars":{' glue(got) '},"want":{' glue(want) '}'];
  end

  figs = open_figures();
  if ~isempty(figs) && ~isempty(fig)
    line = [line ',"figs":' figs_json(figs)];
    if ~isempty(head{3})
      try
        picture(S, figs(end), head{3});
        line = [line ',"image":true'];
      catch e
        line = [line ',"imageError":' q(e.message)];
      end
    end
  end
  line = [line '}'];
end

function [out, err] = run_code(cmd)
%RUN_CODE  The error is caught inside the text given to evalc. Otherwise evalc would throw away what was printed before it.
  err = [];
  out = evalc('err = guard(cmd);');
end

function err = guard(cmd)
  err = [];
  try
    evalin('base', cmd);
  catch e
    err = e;
  end
end

function v = value_of(w4u_setup, w4u_expr)
%VALUE_OF  The expected value, computed away from the user's variables.
  if ~isempty(w4u_setup), eval(w4u_setup); end
  v = eval(w4u_expr);
end

function reset_all(S)
%RESET_ALL  The slow way: every function is read again afterwards. Once at the start is enough.
  evalin('base', 'clear all');
  reset_run(S, {}, false);
  cd(S.home);
end

function reset_run(S, files, full)
%RESET_RUN  Every run starts as if the engine had just been opened. "clear all" would also throw away the functions
%   of MATLAB itself, so it is only used for code that defines functions or changes the path on its own.
  if ~isempty(open_figures()), close('all', 'force'); end
  fclose('all');
  if full
    evalin('base', 'clear all');
  else
    evalin('base', 'clear global'); evalin('base', 'clear variables');
    for i = 1:numel(files), evalin('base', ['clear ' files{i}]); end
  end
  if ~strcmp(path, S.path), path(S.path); end
  warning(S.warn);
  lasterr(''); lastwarn('');
  format;
  set(0, 'DefaultFigureVisible', 'off');
  rng('default');
  if S.oct
    fixed_point_format(false); output_precision(5); split_long_rows(true); print_empty_dimensions(true); more('off');
  else
    dbclear('all'); more('off');
  end
end

function prepare_octave()
  more('off');
  page_screen_output(false); page_output_immediately(true);
  crash_dumps_octave_core(false); sigterm_dumps_octave_core(false);
  debug_on_error(false); beep_on_error(false);
  if exist('mfile_encoding', 'builtin'), mfile_encoding('utf-8'); end
  warning('off', 'Octave:gnuplot-graphics'); warning('off', 'Octave:fltk-graphics');
end

function picture(S, fig, file)
  % in Octave only gnuplot can save a figure that is not on the screen, FLTK refuses it
  if S.oct && any(strcmp(available_graphics_toolkits(), 'gnuplot')), graphics_toolkit(fig, 'gnuplot'); end
  print(fig, file, '-dpng', '-r110');
end

function s = about(S)
  if S.oct
    kits = available_graphics_toolkits(); kit = '';
    if ~isempty(kits), kit = graphics_toolkit(); end
    s = ['{"engine":"octave","version":' q(version()) ',"pid":' sprintf('%d', getpid()) ',"library":' tf_(exist('num2str', 'file') == 2) ',"graphics":' q(kit) '}'];
  else
    s = ['{"engine":"matlab","version":' q(version('-release')) ',"pid":' sprintf('%d', feature('getpid')) ',"library":true,"graphics":"matlab"}'];
  end
end

% --- figures ---

function h = open_figures()
  h = findall(0, 'Type', 'figure');
  if numel(h) > 1
    no = zeros(1, numel(h));
    for i = 1:numel(h), no(i) = get(h(i), 'Number'); end
    [~, order] = sort(no);
    h = h(order);
  end
end

function s = figs_json(figs)
%FIGS_JSON  What the figures show, read from the graphics objects.
  all_ = {};
  for f = 1:numel(figs)
    ax = findobj(figs(f), 'Type', 'axes');
    for i = numel(ax):-1:1
      if any(strcmp(get(ax(i), 'Tag'), {'legend', 'colorbar'})), continue, end
      kids = get(ax(i), 'Children'); items = {};
      for j = numel(kids):-1:1, items{end + 1} = item_json(kids(j)); end
      all_{end + 1} = ['{"figure":' sprintf('%d', f) ',"legend":' legend_json(ax(i)) limits(ax(i)) ',"title":' label(ax(i), 'Title') ',"xlabel":' label(ax(i), 'XLabel') ',"ylabel":' label(ax(i), 'YLabel') ...
        ',"zlabel":' label(ax(i), 'ZLabel') ',"grid":' tf_(strcmp(get(ax(i), 'XGrid'), 'on')) ',"items":[' glue(items) ']}'];
    end
  end
  s = ['[' glue(all_) ']'];
end

function s = limits(ax)
  s = '';
  for p = {'XLim', 'YLim'}, v = get(ax, p{1}); s = [s ',"' lower(p{1}) '":[' sprintf('%.10g,%.10g', v) ']']; end
  for p = {'XScale', 'YScale'}, s = [s ',"' lower(p{1}) '":' q(get(ax, p{1}))]; end
end

function s = legend_json(ax)
  t = {};
  try
    if exist('OCTAVE_VERSION', 'builtin')
      l = get(ax, '__legend_handle__'); if any(ishghandle(l)), t = get(l, 'String'); end
    else
      l = get(ax, 'Legend'); if ~isempty(l), t = get(l, 'String'); end
    end
  catch
  end
  if ischar(t), t = cellstr(t); end
  c = cell(1, numel(t)); for i = 1:numel(t), c{i} = q(t{i}); end
  s = ['[' glue(c) ']'];
end

function s = label(ax, name)
  t = get(get(ax, name), 'String');
  if iscell(t)
    if isempty(t), t = ''; else, t = t{1}; end
  end
  s = q(t);
end

function s = item_json(h)
  s = ['{"type":' q(get(h, 'Type'))];
  for p = {'XData', 'YData', 'ZData'}
    try
      s = [s ',"' lower(p{1}(1)) '":' dump(double(get(h, p{1})), 100000)];
    catch
    end
  end
  for p = {'LineStyle', 'Marker'}
    try
      s = [s ',"' lower(p{1}) '":' q(get(h, p{1}))];
    catch
    end
  end
  try
    s = [s ',"width":' sprintf('%.4g', get(h, 'LineWidth'))];
  catch
  end
  try
    c = get(h, 'Color');
    if isnumeric(c), s = [s ',"color":[' sprintf('%.4g,%.4g,%.4g', c) ']']; end
  catch
  end
  s = [s '}'];
end

% --- values as JSON ---

function s = all_vars()
  w = evalin('base', 'who'); s = cell(1, numel(w));
  for i = 1:numel(w)
    s{i} = [q(w{i}) ':' dump(evalin('base', w{i}), 200)];
  end
  s = ['{' glue(s) '}'];
end

function s = dump(v, limit)
%DUMP  Class, size and values. Values are left out when there are more than limit of them.
  try
    s = ['{"c":' q(class(v)) ',"s":[' ints(size(v)) ']'];
    if isa(v, 'function_handle')
      s = [s ',"f":' q(func2str(v)) '}']; return
    end
    if numel(v) > limit, s = [s ',"big":true}']; return, end
    if isnumeric(v) || islogical(v)
      if issparse(v), s = [s ',"sparse":true']; v = full(v); end
      if isreal(v), s = [s ',"v":[' nums(v) ']'];
      else, s = [s ',"v":[' nums(real(v)) '],"i":[' nums(imag(v)) ']'];
      end
    elseif ischar(v)
      rows = cell(1, size(v, 1));
      for i = 1:numel(rows), rows{i} = q(v(i, :)); end
      s = [s ',"v":[' glue(rows) ']'];
    elseif isa(v, 'string')
      rows = cell(1, numel(v));
      for i = 1:numel(rows), rows{i} = q(char(v(i))); end
      s = [s ',"v":[' glue(rows) ']'];
    elseif iscell(v)
      rows = cell(1, numel(v));
      for i = 1:numel(rows), rows{i} = dump(v{i}, limit); end
      s = [s ',"v":[' glue(rows) ']'];
    elseif isstruct(v)
      names = fieldnames(v); rows = cell(1, numel(v));
      for i = 1:numel(rows)
        one = cell(1, numel(names));
        for j = 1:numel(names), one{j} = [q(names{j}) ':' dump(v(i).(names{j}), limit)]; end
        rows{i} = ['{' glue(one) '}'];
      end
      s = [s ',"v":[' glue(rows) ']'];
    else
      s = [s ',"other":true'];
    end
    s = [s '}'];
  catch
    s = ['{"c":' q(class(v)) ',"s":[1,1],"other":true}'];
  end
end

function s = nums(v)
  v = v(:);
  if isempty(v), s = ''; return, end
  if isfloat(v)
    v = double(v); v(isnan(v)) = NaN; % Octave writes its missing value as NA
    s = sprintf('%.17g,', v);
    s = strrep(strrep(s, 'NaN', '"NaN"'), 'Inf', '"Inf"');
    s = strrep(s, '-"Inf"', '"-Inf"');
  else
    s = sprintf('%d,', v);
  end
  s = s(1:end - 1);
end

function s = ints(v)
  s = sprintf('%d,', v); s = s(1:end - 1);
end

function s = err_json(e)
  if isempty(e), s = 'null'; return, end
  st = cell(1, 0);
  try
    for i = 1:numel(e.stack)
      [~, file] = fileparts(e.stack(i).file); col = 0;
      if isfield(e.stack, 'column'), col = e.stack(i).column; end
      st{end + 1} = ['{"file":' q(file) ',"line":' sprintf('%d', e.stack(i).line) ',"column":' sprintf('%d', col) '}'];
    end
  catch
  end
  s = ['{"id":' q(e.identifier) ',"message":' q(e.message) ',"stack":[' glue(st) ']}'];
end

function s = q(t)
%Q  A JSON string.
  t = char(t); t = t(:).';
  t = strrep(t, '\', '\\'); t = strrep(t, '"', '\"');
  t = strrep(t, char(10), '\n'); t = strrep(t, char(13), '\r'); t = strrep(t, char(9), '\t');
  low = t < 32;
  if any(low)
    for c = unique(double(t(low))), t = strrep(t, char(c), sprintf('\\u%04x', c)); end
  end
  s = ['"' t '"'];
end

function s = tf_(x)
  if x, s = 'true'; else, s = 'false'; end
end

function s = glue(c)
  s = sprintf('%s,', c{:});
  if isempty(c), s = ''; else, s = s(1:end - 1); end
end

function c = cut(t, sep)
  c = strsplit(t, char(sep), 'CollapseDelimiters', false);
end

function c = list(t)
  if isempty(t), c = {}; else, c = cut(t, 29); end
end

% --- files ---

function fid = open_file(f, mode, oct)
  if oct, fid = fopen(f, mode); else, fid = fopen(f, mode, 'n', 'UTF-8'); end
end

function t = take(f, oct)
  t = ''; fid = open_file(f, 'r', oct);
  if fid >= 0, t = fread(fid, [1 Inf], '*char'); fclose(fid); end
end

function put(f, text, mode)
  fid = open_file(f, mode, exist('OCTAVE_VERSION', 'builtin') ~= 0);
  fwrite(fid, [text char(10)], 'char');
  fclose(fid);
end

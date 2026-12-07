#!/usr/bin/env node
'use strict';

/*
 * Static site check for Phantom Limbs (no dependencies).
 * Catches silent content drops in data/site-data.js and copy drift in index.html.
 */
var fs = require('fs');
var path = require('path');
var vm = require('vm');
var childProcess = require('child_process');
var zlib = require('zlib');

var root = path.resolve(__dirname, '..');
var errors = [];

function fail(msg) { errors.push(msg); }

// 1. JavaScript syntax checks
['assets/js/main.js', 'data/site-data.js'].forEach(function (rel) {
  var res = childProcess.spawnSync(process.execPath, ['--check', path.join(root, rel)], { encoding: 'utf8' });
  if (res.status !== 0) fail(rel + ' syntax error:\n' + (res.stderr || res.stdout));
});

// 2. Load data/site-data.js and validate entries that main.js would silently drop
var sandbox = { window: {} };
try {
  vm.runInNewContext(fs.readFileSync(path.join(root, 'data/site-data.js'), 'utf8'), sandbox, { filename: 'data/site-data.js' });
} catch (e) {
  fail('Could not evaluate data/site-data.js: ' + e.message);
}
var PL = sandbox.window.PL || {};

function isTbd(str) {
  return /^(?:tbd|tba)$/i.test(String(str || '').trim());
}

function validDate(str) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(str || ''));
  if (!m) return false;
  var d = new Date(+m[1], +m[2] - 1, +m[3]);
  return d.getMonth() === +m[2] - 1;
}

function validPlayerUrl(link) {
  var u;
  try { u = new URL(String(link || '').trim()); } catch (e) { return false; }
  if (u.protocol !== 'https:') return false;
  var host = u.hostname.replace(/^www\./, '');
  if (host === 'open.spotify.com') {
    return /^\/embed\//.test(u.pathname) || /^\/(?:intl-[a-z-]+\/)?(track|album|playlist|artist|episode)\/[A-Za-z0-9]+/.test(u.pathname);
  }
  if (host === 'music.apple.com' || host === 'embed.music.apple.com') return true;
  if (host === 'soundcloud.com' || host === 'w.soundcloud.com') return true;
  if (host === 'bandcamp.com' && /^\/EmbeddedPlayer\//.test(u.pathname)) return true;
  return false;
}

function validYoutube(v) {
  if (v && v.id && /^[\w-]{6,20}$/.test(v.id)) return true;
  var u;
  try { u = new URL(String((v && v.url) || '').trim()); } catch (e) { return false; }
  var host = u.hostname.replace(/^(www|m)\./, '');
  var id = '';
  if (host === 'youtu.be') id = u.pathname.slice(1);
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    id = u.searchParams.get('v') || (/^\/(?:shorts|embed|live)\/([\w-]+)/.exec(u.pathname) || [])[1] || '';
  }
  return /^[\w-]{6,20}$/.test(id);
}

function validEntitySite(val, who) {
  if (val === undefined || val === null || val === false || val === '') return;
  if (val === true) return;
  if (typeof val !== 'string') { fail(who + ': must be a domain string, true, or "google:..."'); return; }
  var v = val.trim();
  if (!v) return;
  if (/^google:/i.test(v)) {
    if (!v.slice(7).trim()) fail(who + ': google: shorthand requires a query or domain');
    return;
  }
  if (/^(?:javascript|data|vbscript|file):/i.test(v) || v.indexOf('//') === 0 || /^http:\/\//i.test(v)) {
    fail(who + ': unsafe or non-https site ' + JSON.stringify(val));
    return;
  }
  var u;
  try { u = new URL(/^https:\/\//i.test(v) ? v : 'https://' + v); } catch (e) { u = null; }
  if (!u || u.protocol !== 'https:' || u.hostname.indexOf('.') === -1) {
    fail(who + ': invalid site/domain ' + JSON.stringify(val));
  }
}

function validClockOrText(val, who) {
  if (val === undefined || val === null || String(val).trim() === '') return;
  if (typeof val !== 'string') { fail(who + ': must be a string'); return; }
  var s = val.trim().replace(/^@\s*/, '').replace(/\s*[–—-]{1,2}\s*/g, '–');
  if (!s || isTbd(s)) return;
  var tok = '(\\d{1,2})(?::(\\d{2}))?\\s*(am|pm)?';
  var rangeRe = new RegExp('^' + tok + '–' + tok + '$', 'i');
  var singleRe = new RegExp('^' + tok + '$', 'i');
  var m = rangeRe.exec(s) || singleRe.exec(s);
  if (!m) return;
  function badTok(h, min, mer) {
    if (+(min || 0) > 59) return true;
    if (mer) return +h < 1 || +h > 12;
    return +h > 23;
  }
  if (m.length > 4) {
    var startMer = m[3] || m[6] || '';
    if (badTok(m[1], m[2], startMer) || badTok(m[4], m[5], m[6] || '')) fail(who + ': invalid clock time ' + JSON.stringify(val));
  } else if (badTok(m[1], m[2], m[3])) {
    fail(who + ': invalid clock time ' + JSON.stringify(val));
  }
}

(PL.shows || []).forEach(function (s, i) {
  var who = 'shows[' + i + ']';
  var tbdDate = isTbd(s && s.date);
  if (!s || (!tbdDate && !validDate(s.date))) fail(who + ': invalid YYYY-MM-DD or TBD date ' + JSON.stringify(s && s.date));
  if (s && s.endDate !== undefined && String(s.endDate).trim() !== '') {
    if (tbdDate) fail(who + ': endDate cannot be set when date is TBD');
    else if (!validDate(s.endDate)) fail(who + ': invalid YYYY-MM-DD endDate ' + JSON.stringify(s.endDate));
    else if (validDate(s.date) && String(s.endDate) < String(s.date)) fail(who + ': endDate precedes date (' + s.endDate + ' < ' + s.date + ')');
  }
  if (!s || !String(s.venue || '').trim()) fail(who + ': missing venue');
  if (!s || !String(s.city || '').trim()) fail(who + ': missing city');
  if (s && s.status !== undefined && ['confirmed', 'sold-out', 'cancelled'].indexOf(s.status) === -1) {
    fail(who + ': invalid status ' + JSON.stringify(s.status));
  }
  validClockOrText(s && s.time, who + '.time');
  validClockOrText(s && s.doors, who + '.doors');
  validEntitySite(s && s.venueSite, who + '.venueSite');
  if (s && s.supportSite && !String(s.support || '').trim()) fail(who + '.supportSite: set without support artist');
  else validEntitySite(s && s.supportSite, who + '.supportSite');
  if (s && s.url !== undefined && String(s.url).trim() !== '') {
    var rawUrl = String(s.url).trim();
    if (/^google:/i.test(rawUrl)) {
      if (!rawUrl.slice(7).trim()) fail(who + '.url: google: shorthand requires a query or domain');
    } else if (/^(?:javascript|data|vbscript|file):/i.test(rawUrl) || rawUrl.indexOf('//') === 0) {
      fail(who + '.url: unsafe URL ' + JSON.stringify(s.url));
    } else if (/^https?:/i.test(rawUrl)) {
      var su;
      try { su = new URL(rawUrl); } catch (e) { su = null; }
      if (!su) fail(who + '.url: malformed URL ' + JSON.stringify(s.url));
      else if (/^(?:www\.)?google\.[a-z.]+$/i.test(su.hostname) && su.pathname === '/search' &&
               !['q', 'kgmid', 'ludocid', 'ibp'].some(function (k) { return (su.searchParams.get(k) || '').trim(); })) {
        fail(who + '.url: Google Search URL missing q/kgmid query ' + JSON.stringify(s.url));
      }
    }
  }
});

var socialCount = 0;
if (PL.social !== undefined && (typeof PL.social !== 'object' || PL.social === null || Array.isArray(PL.social))) {
  fail('social: must be an object');
} else if (PL.social) {
  Object.keys(PL.social).forEach(function (k) {
    var raw = String(PL.social[k] || '').trim();
    if (!raw) return;
    var u;
    try { u = new URL(raw); } catch (e) { u = null; }
    if (!u || u.protocol !== 'https:') fail('social.' + k + ': must be an https:// URL, got ' + JSON.stringify(PL.social[k]));
    else socialCount++;
  });
}

var MAX_AUDIO_BYTES = 25 * 1024 * 1024;
if (PL.playlist !== undefined && !Array.isArray(PL.playlist)) fail('playlist: must be an array');
(Array.isArray(PL.playlist) ? PL.playlist : []).forEach(function (t, i) {
  var who = 'playlist[' + i + ']';
  if (!t || !String(t.title || '').trim()) fail(who + ': missing title');
  var src = String((t && t.src) || '').trim().replace(/^\//, '');
  if (!/^assets\/audio\/[a-z0-9._-]+\.(m4a|mp3|ogg|opus|aac|wav)$/i.test(src)) {
    fail(who + ': src must be a local file under assets/audio/ (.m4a, .mp3, .ogg, .opus, .aac, .wav), got ' + JSON.stringify(t && t.src));
  } else {
    var audioFull = path.resolve(root, src);
    if (audioFull.indexOf(root + path.sep) !== 0 || !fs.existsSync(audioFull) || !fs.statSync(audioFull).isFile()) {
      fail(who + ': audio file not found: ' + src);
    } else {
      var st = fs.statSync(audioFull);
      if (st.size === 0) fail(who + ': audio file is empty: ' + src);
      else if (st.size > MAX_AUDIO_BYTES) fail(who + ': audio file exceeds 25 MB (' + st.size + ' bytes); compress to .m4a or .mp3: ' + src);
    }
  }
  if (t && t.duration !== undefined && String(t.duration).trim() !== '' && !/^\d{1,2}:[0-5]\d$/.test(String(t.duration).trim())) {
    fail(who + ': duration must be M:SS or MM:SS, got ' + JSON.stringify(t.duration));
  }
  if (t && t.cover !== undefined && String(t.cover).trim() !== '') {
    var cov = String(t.cover).trim();
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(cov)) fail(who + ': cover must be a local path, got ' + JSON.stringify(t.cover));
    else {
      var covFull = path.resolve(root, cov.replace(/^\//, ''));
      if (covFull.indexOf(root + path.sep) !== 0 || !fs.existsSync(covFull) || !fs.statSync(covFull).isFile()) {
        fail(who + ': cover file not found: ' + cov);
      }
    }
  }
  if (t && t.streamUrl !== undefined && String(t.streamUrl).trim() !== '') {
    var su;
    try { su = new URL(String(t.streamUrl).trim()); } catch (e) { su = null; }
    if (!su || su.protocol !== 'https:') fail(who + ': streamUrl must be an https:// URL, got ' + JSON.stringify(t.streamUrl));
  }
  if (t && t.peaks !== undefined) {
    if (!Array.isArray(t.peaks) || t.peaks.length !== 28 || !t.peaks.every(function (n) { return typeof n === 'number' && isFinite(n) && n >= 0 && n <= 1; })) {
      fail(who + ': peaks must be an array of 28 numbers between 0 and 1');
    }
  }
});

(PL.listen || []).forEach(function (t, i) {
  if (!t || !validPlayerUrl(t.url || t.embed)) fail('listen[' + i + ']: unsupported player URL ' + JSON.stringify(t && (t.url || t.embed)));
});

(PL.watch || []).forEach(function (v, i) {
  if (!v || !validYoutube(v)) fail('watch[' + i + ']: invalid YouTube entry ' + JSON.stringify(v));
  if (v && v.reel !== undefined && typeof v.reel !== 'boolean') fail('watch[' + i + ']: reel must be boolean, got ' + JSON.stringify(v.reel));
});

function stripAssetQuery(rawUrl) {
  var s = String(rawUrl || '').trim();
  var q = s.indexOf('?');
  if (q === -1) return s;
  if (!/^v=[A-Za-z0-9._-]+$/.test(s.slice(q + 1))) return null;
  return s.slice(0, q);
}

function readImageDims(relPath) {
  var clean = stripAssetQuery(relPath);
  if (!clean) return null;
  var full = path.resolve(root, clean.replace(/^\//, ''));
  if (full.indexOf(root + path.sep) !== 0 || !fs.existsSync(full) || !fs.statSync(full).isFile()) return null;
  var buf = fs.readFileSync(full);
  if (buf.length >= 24 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  if (buf.length >= 30 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    var chunk = buf.toString('ascii', 12, 16);
    if (chunk === 'VP8 ' && buf[23] === 0x9D && buf[24] === 0x01 && buf[25] === 0x2A) {
      return { width: buf.readUInt16LE(26) & 0x3FFF, height: buf.readUInt16LE(28) & 0x3FFF };
    }
    if (chunk === 'VP8L' && buf[20] === 0x2F) {
      var bits = buf.readUInt32LE(21);
      return { width: (bits & 0x3FFF) + 1, height: ((bits >> 14) & 0x3FFF) + 1 };
    }
    if (chunk === 'VP8X') {
      return { width: buf.readUIntLE(24, 3) + 1, height: buf.readUIntLE(27, 3) + 1 };
    }
  }
  if (buf.length >= 4 && buf[0] === 0xFF && buf[1] === 0xD8) {
    var pos = 2;
    while (pos + 1 < buf.length) {
      if (buf[pos] !== 0xFF) break;
      while (pos < buf.length && buf[pos] === 0xFF) pos++;
      if (pos >= buf.length) break;
      var m = buf[pos++];
      if (m === 0xD8 || m === 0xD9 || m === 0x01 || (m >= 0xD0 && m <= 0xD7)) continue;
      if (pos + 2 > buf.length) break;
      var segLen = buf.readUInt16BE(pos);
      if (segLen < 2 || pos + segLen > buf.length) break;
      if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) {
        if (pos + 7 > buf.length) break;
        return { width: buf.readUInt16BE(pos + 5), height: buf.readUInt16BE(pos + 3) };
      }
      pos += segLen;
    }
  }
  return null;
}

function checkImageDims(who, relPath, expW, expH) {
  var dims = readImageDims(relPath);
  if (!dims) fail(who + ': could not read dimensions of ' + relPath);
  else if (dims.width !== expW || dims.height !== expH) {
    fail(who + ': ' + relPath + ' is ' + dims.width + 'x' + dims.height + ', expected ' + expW + 'x' + expH);
  }
}

function readIcoSizes(relPath) {
  var clean = stripAssetQuery(relPath);
  if (!clean) return null;
  var full = path.resolve(root, clean.replace(/^\//, ''));
  if (full.indexOf(root + path.sep) !== 0 || !fs.existsSync(full) || !fs.statSync(full).isFile()) return null;
  var buf = fs.readFileSync(full);
  if (buf.length < 6 || buf.readUInt16LE(0) !== 0 || buf.readUInt16LE(2) !== 1) return null;
  var count = buf.readUInt16LE(4);
  if (count < 1 || buf.length < 6 + count * 16) return null;
  var sizes = [];
  for (var i = 0; i < count; i++) {
    var off = 6 + i * 16;
    var w = buf[off] || 256;
    var h = buf[off + 1] || 256;
    var bytesInRes = buf.readUInt32LE(off + 8);
    var imgOffset = buf.readUInt32LE(off + 12);
    if (!bytesInRes || imgOffset + bytesInRes > buf.length) return null;
    sizes.push(w + 'x' + h);
  }
  return sizes;
}

function countPngWhiteFringe(relPath) {
  var clean = stripAssetQuery(relPath);
  if (!clean) return null;
  var full = path.resolve(root, clean.replace(/^\//, ''));
  if (full.indexOf(root + path.sep) !== 0 || !fs.existsSync(full) || !fs.statSync(full).isFile()) return null;
  var buf = fs.readFileSync(full);
  if (buf.length < 33 || buf[0] !== 0x89 || buf[1] !== 0x50 || buf[2] !== 0x4E || buf[3] !== 0x47) return null;
  var width = buf.readUInt32BE(16);
  var height = buf.readUInt32BE(20);
  var bitDepth = buf[24];
  var colorType = buf[25];
  var interlace = buf[28];
  if (bitDepth !== 8 || colorType !== 6 || interlace !== 0) return null;
  var idats = [];
  var pos = 8;
  while (pos + 8 <= buf.length) {
    var len = buf.readUInt32BE(pos);
    var type = buf.toString('ascii', pos + 4, pos + 8);
    if (pos + 12 + len > buf.length) return null;
    if (type === 'IDAT') idats.push(buf.subarray(pos + 8, pos + 8 + len));
    if (type === 'IEND') break;
    pos += 12 + len;
  }
  var raw;
  try { raw = zlib.inflateSync(Buffer.concat(idats)); } catch (e) { return null; }
  var bpp = 4;
  var stride = width * bpp;
  if (raw.length < height * (1 + stride)) return null;
  var prev = new Uint8Array(stride);
  var curr = new Uint8Array(stride);
  var fringe = 0;
  function paeth(a, b, c) {
    var p = a + b - c;
    var pa = Math.abs(p - a);
    var pb = Math.abs(p - b);
    var pc = Math.abs(p - c);
    if (pa <= pb && pa <= pc) return a;
    return pb <= pc ? b : c;
  }
  for (var y = 0; y < height; y++) {
    var rowOff = y * (1 + stride);
    var filt = raw[rowOff];
    for (var x = 0; x < stride; x++) {
      var val = raw[rowOff + 1 + x];
      var left = x >= bpp ? curr[x - bpp] : 0;
      var up = prev[x];
      var upLeft = x >= bpp ? prev[x - bpp] : 0;
      if (filt === 0) curr[x] = val;
      else if (filt === 1) curr[x] = (val + left) & 0xFF;
      else if (filt === 2) curr[x] = (val + up) & 0xFF;
      else if (filt === 3) curr[x] = (val + ((left + up) >> 1)) & 0xFF;
      else if (filt === 4) curr[x] = (val + paeth(left, up, upLeft)) & 0xFF;
      else return null;
    }
    for (var i = 0; i < stride; i += 4) {
      var r = curr[i], g = curr[i + 1], b = curr[i + 2], a = curr[i + 3];
      if (a > 0 && a < 180 && r > 180 && g > 180 && b > 180) fringe++;
    }
    var tmp = prev;
    prev = curr;
    curr = tmp;
  }
  return fringe;
}

(PL.photos || []).forEach(function (p, i) {
  if (!p || !p.src) { fail('photos[' + i + ']: missing src'); return; }
  var localSrc = !/^https?:/i.test(p.src);
  if (localSrc && !fs.existsSync(path.join(root, p.src.replace(/^\//, '')))) {
    fail('photos[' + i + ']: file not found: ' + p.src);
  }
  if (p.thumb && !/^https?:/i.test(p.thumb) && !fs.existsSync(path.join(root, p.thumb.replace(/^\//, '')))) {
    fail('photos[' + i + ']: thumb file not found: ' + p.thumb);
  }
  if (!p.width || !p.height) fail('photos[' + i + ']: missing width/height');
  else if (localSrc && fs.existsSync(path.join(root, p.src.replace(/^\//, '')))) {
    checkImageDims('photos[' + i + ']', p.src, p.width, p.height);
  }
  if (typeof p.alt !== 'string' || !p.alt.trim()) fail('photos[' + i + ']: missing alt text');
});

// 3. Copy sync and CSP checks in index.html
var html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
var strippedHtml = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<script\b[\s\S]*?<\/script>/gi, '');
if (/<[a-z][^>]*\sstyle\s*=/i.test(strippedHtml)) {
  fail('index.html contains an inline style= attribute (blocked by Content-Security-Policy in vercel.json).');
}

function decodeEntities(s) {
  return String(s || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
}
var descMeta = (/<meta\s+name="description"\s+content="([^"]*)"/.exec(html) || [])[1];
var ogDescMeta = (/<meta\s+property="og:description"\s+content="([^"]*)"/.exec(html) || [])[1];
var ledeHtml = (/<p\s+class="lede">([\s\S]*?)<\/p>/.exec(html) || [])[1];
var ledePlain = decodeEntities(String(ledeHtml || '').replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
var descPlain = decodeEntities(descMeta).replace(/\s+/g, ' ').trim();
var ledeFirstSentence = (/^[^.!?]+[.!?]/.exec(ledePlain) || [])[0] || ledePlain;
if (!descMeta || descMeta !== ogDescMeta || (descPlain !== ledePlain && descPlain !== ledeFirstSentence)) {
  fail('Bio opening sentence out of sync between <meta name="description">, <meta property="og:description">, and <p class="lede">.');
}

function getAttr(tag, attrName) {
  var m = new RegExp('(?:^|\\s)' + attrName + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i').exec(tag);
  return m ? (m[1] !== undefined ? m[1] : m[2] !== undefined ? m[2] : m[3]) : null;
}

function checkLocalAsset(who, rawUrl) {
  var u = String(rawUrl || '').trim();
  if (!u) { fail(who + ': empty image URL'); return; }
  if (/^(?:https?:|data:)/i.test(u)) return;
  var clean = stripAssetQuery(u);
  if (!clean) { fail(who + ': invalid asset query string: ' + u); return; }
  var full = path.resolve(root, clean.replace(/^\//, ''));
  if (full.indexOf(root + path.sep) !== 0 || !fs.existsSync(full) || !fs.statSync(full).isFile()) {
    fail(who + ': file not found: ' + u);
  }
}

function checkMediaTags(who, cleanBlock) {
  var primaryImgSrc = '';
  var tagRe = /<(img|source)\b[^>]*>/gi, tagMatch;
  while ((tagMatch = tagRe.exec(cleanBlock)) !== null) {
    var tag = tagMatch[0];
    var isImg = /^<img\b/i.test(tag);
    var src = getAttr(tag, 'src');
    var srcset = getAttr(tag, 'srcset');
    if (isImg) {
      if (!src || !src.trim()) fail(who + ': <img> missing src');
      else { checkLocalAsset(who, src); primaryImgSrc = src.trim(); }
      var w = getAttr(tag, 'width'), h = getAttr(tag, 'height');
      if (!/^[1-9]\d*$/.test(String(w || '').trim()) || !/^[1-9]\d*$/.test(String(h || '').trim())) {
        fail(who + ': <img> requires positive numeric width and height');
      } else if (src && !/^(?:https?:|data:)/i.test(src)) {
        checkImageDims(who, src.trim(), +w, +h);
      }
    } else {
      if (srcset === null) fail(who + ': <source> missing srcset');
      if (src !== null) checkLocalAsset(who, src);
    }
    if (srcset !== null) {
      if (!srcset.trim()) fail(who + ': empty srcset');
      else srcset.split(',').forEach(function (part) {
        var tokens = part.trim().split(/\s+/);
        var url = tokens[0], desc = tokens[1] || '';
        checkLocalAsset(who, url);
        var wm = /^([1-9]\d*)w$/.exec(desc);
        if (wm && !/^(?:https?:|data:)/i.test(url)) {
          var dims = readImageDims(url);
          if (!dims) fail(who + ': could not read dimensions of ' + url);
          else if (dims.width !== +wm[1]) fail(who + ': ' + url + ' width is ' + dims.width + ', srcset declares ' + wm[1] + 'w');
        }
      });
    }
  }
  return primaryImgSrc;
}

var groupFig = (/<figure\s+class="group-photo[^"]*"[^>]*>([\s\S]*?)<\/figure>/i.exec(html) || [])[1];
if (!groupFig) fail('Missing <figure class="group-photo"> in index.html');
else if (!checkMediaTags('group-photo', groupFig.replace(/<!--[\s\S]*?-->/g, ''))) {
  fail('group-photo: missing <img> inside <figure class="group-photo">');
}

var proseHtml = (/<section\b[^>]*id="band"[^>]*>[\s\S]*?<div\s+class="prose">([\s\S]*?)<\/div>/i.exec(html) || [])[1] || '';
var prosePlain = decodeEntities(proseHtml.replace(/<[^>]+>/g, ''));

var schemaRaw = (/<script\s+type="application\/ld\+json"\s+id="schema-json">([\s\S]*?)<\/script>/i.exec(html) || [])[1];
var htmlGenres = null;
try { htmlGenres = JSON.parse(schemaRaw || '{}').genre; } catch (e) { fail('index.html #schema-json is not valid JSON: ' + e.message); }
var mainJs = fs.readFileSync(path.join(root, 'assets/js/main.js'), 'utf8');
var mainGenreMatch = /\bgenre\s*:\s*(\[[^\]]*\])/.exec(mainJs);
var mainGenres = null;
if (mainGenreMatch) {
  try { mainGenres = vm.runInNewContext(mainGenreMatch[1]); } catch (e) { mainGenres = null; }
}
if (!Array.isArray(htmlGenres) || !htmlGenres.length || !Array.isArray(mainGenres) || JSON.stringify(htmlGenres) !== JSON.stringify(mainGenres)) {
  fail('MusicGroup genre list out of sync between index.html (#schema-json) and assets/js/main.js (initStructuredData).');
} else {
  var proseLower = prosePlain.toLowerCase();
  htmlGenres.forEach(function (g) {
    if (proseLower.indexOf(String(g).toLowerCase()) === -1) {
      fail('MusicGroup genre ' + JSON.stringify(g) + ' missing from #band .prose bio copy.');
    }
  });
}

var cardRe = /<li\s+class="band-member">([\s\S]*?)<\/li>/g;
var match, count = 0, totalMemberPoses = 0;
while ((match = cardRe.exec(html)) !== null) {
  count++;
  var block = match[1];
  var name = decodeEntities((/<span\s+class="band-member__name">([^<]+)<\/span>/.exec(block) || [])[1] || '').trim();
  var label = decodeEntities((/aria-label="([^"]+)"/.exec(block) || [])[1] || '').trim();
  var initials = ((/data-initials="([^"]+)"/.exec(block) || [])[1] || '').trim();
  var expectedInitials = name.split(/\s+/).filter(Boolean).map(function (w) { return w[0].toUpperCase(); }).join('');
  if (!name) fail('band-member[' + count + ']: missing .band-member__name');
  else if (prosePlain.indexOf(name) === -1) fail('band-member (' + name + '): name missing from #band .prose bio copy');
  if (label && label !== 'Enlarge ' + name) fail('band-member (' + name + '): aria-label ' + JSON.stringify(label) + ' != ' + JSON.stringify('Enlarge ' + name));
  if (initials && initials !== expectedInitials) fail('band-member (' + name + '): data-initials ' + JSON.stringify(initials) + ' != ' + JSON.stringify(expectedInitials));

  var who = 'band-member (' + (name || count) + ')';
  var cleanBlock = block.replace(/<!--[\s\S]*?-->/g, '');
  var primaryImgSrc = checkMediaTags(who, cleanBlock);

  var portraitTag = (/<div\s+class="band-member__portrait"[^>]*>/i.exec(cleanBlock) || [])[0] || '';
  var rawPhotos = getAttr(portraitTag, 'data-photos');
  if (rawPhotos !== null) {
    var slugs = rawPhotos.split(',').map(function (s) { return s.trim(); });
    var seenSlugs = {};
    if (!slugs.length || !slugs[0]) fail(who + ': empty data-photos attribute');
    slugs.forEach(function (slug) {
      if (!/^[a-z0-9-]+$/.test(slug)) { fail(who + ': invalid data-photos slug ' + JSON.stringify(slug)); return; }
      if (seenSlugs[slug]) fail(who + ': duplicate data-photos slug ' + slug);
      seenSlugs[slug] = true;
      totalMemberPoses++;
      var base = 'assets/img/members/' + slug;
      checkLocalAsset(who, base + '-400.webp');
      checkLocalAsset(who, base + '-880.webp');
      checkLocalAsset(who, base + '-880.jpg');
      checkImageDims(who, base + '-400.webp', 400, 500);
      checkImageDims(who, base + '-880.webp', 880, 1100);
      checkImageDims(who, base + '-880.jpg', 880, 1100);
    });
    if (slugs[0] && primaryImgSrc && primaryImgSrc !== 'assets/img/members/' + slugs[0] + '-880.jpg') {
      fail(who + ': primary <img> ' + primaryImgSrc + ' does not match first data-photos slug ' + slugs[0]);
    }
  }
}
if (!count) fail('No .band-member items found in index.html');
if (!/<aside\b[^>]*\bdata-player\b[^>]*>[\s\S]*?<audio\b[^>]*\bpreload="none"[^>]*\bdata-player-audio\b/i.test(html)) {
  fail('Missing <aside ... data-player> with <audio preload="none" data-player-audio> in index.html');
}

// 4. Logo, Open Graph, icon, manifest, cache-sync, and white-halo fringe checks
var preloadTag = null;
var headIconCount = 0;
var linkTagRe = /<link\b[^>]*>/gi, linkMatch;
while ((linkMatch = linkTagRe.exec(html)) !== null) {
  var linkRel = String(getAttr(linkMatch[0], 'rel') || '').toLowerCase();
  if (linkRel === 'preload' && String(getAttr(linkMatch[0], 'as') || '').toLowerCase() === 'image') {
    preloadTag = linkMatch[0];
  } else if (linkRel === 'icon' || linkRel === 'apple-touch-icon') {
    headIconCount++;
    var iconHref = getAttr(linkMatch[0], 'href');
    if (!iconHref) fail('head-icon[' + headIconCount + ']: missing href');
    else checkLocalAsset('head-icon[' + headIconCount + ']', iconHref);
  }
}
if (headIconCount < 4) fail('Expected at least 4 head icon <link> tags, found ' + headIconCount);

var preloadHref = '', preloadSrcset = '', preloadSizes = '';
if (!preloadTag) fail('Missing <link rel="preload" as="image"> in index.html');
else {
  preloadHref = String(getAttr(preloadTag, 'href') || '').trim();
  preloadSrcset = String(getAttr(preloadTag, 'imagesrcset') || '').trim();
  preloadSizes = String(getAttr(preloadTag, 'imagesizes') || '').trim();
  if (!preloadHref) fail('hero-preload: missing href');
  else {
    checkLocalAsset('hero-preload', preloadHref);
    checkImageDims('hero-preload', preloadHref, 1109, 760);
  }
  if (!preloadSrcset) fail('hero-preload: missing imagesrcset');
  else {
    var matchedPreloadHref = false;
    preloadSrcset.split(',').forEach(function (part) {
      var tokens = part.trim().split(/\s+/);
      var url = tokens[0], desc = tokens[1] || '';
      checkLocalAsset('hero-preload', url);
      if (desc === '1109w' && url === preloadHref) matchedPreloadHref = true;
      var wm = /^([1-9]\d*)w$/.exec(desc);
      if (wm) {
        var pDims = readImageDims(url);
        if (!pDims) fail('hero-preload: could not read dimensions of ' + url);
        else if (pDims.width !== +wm[1]) fail('hero-preload: ' + url + ' width is ' + pDims.width + ', imagesrcset declares ' + wm[1] + 'w');
      }
    });
    if (preloadHref && !matchedPreloadHref) {
      fail('hero-preload: href (' + preloadHref + ') does not match 1109w entry in imagesrcset (' + preloadSrcset + ')');
    }
  }
}

var navLogoHtml = (/<a\s+class="nav__logo"[^>]*>([\s\S]*?)<\/a>/i.exec(html) || [])[1];
if (!navLogoHtml) fail('Missing <a class="nav__logo"> in index.html');
else if (!checkMediaTags('nav-logo', navLogoHtml.replace(/<!--[\s\S]*?-->/g, ''))) {
  fail('nav-logo: missing <img> inside .nav__logo');
}

var heroLogoHtml = (/<h1\s+class="hero__logo"[^>]*>([\s\S]*?)<\/h1>/i.exec(html) || [])[1];
if (!heroLogoHtml) fail('Missing <h1 class="hero__logo"> in index.html');
else {
  var cleanHeroLogo = heroLogoHtml.replace(/<!--[\s\S]*?-->/g, '');
  if (!checkMediaTags('hero-logo', cleanHeroLogo)) {
    fail('hero-logo: missing <img> inside .hero__logo');
  }
  var heroSourceMatch = /<source\b[^>]*type=["']image\/webp["'][^>]*>/i.exec(cleanHeroLogo);
  if (!heroSourceMatch) fail('hero-logo: missing <source type="image/webp">');
  else if (preloadTag) {
    var heroSrcset = String(getAttr(heroSourceMatch[0], 'srcset') || '').trim();
    var heroSizes = String(getAttr(heroSourceMatch[0], 'sizes') || '').trim();
    if (heroSrcset !== preloadSrcset) {
      fail('hero-preload imagesrcset (' + preloadSrcset + ') out of sync with .hero__logo <source srcset> (' + heroSrcset + ')');
    }
    if (heroSizes !== preloadSizes) {
      fail('hero-preload imagesizes (' + preloadSizes + ') out of sync with .hero__logo <source sizes> (' + heroSizes + ')');
    }
  }
}

checkImageDims('og:image', 'assets/img/og.jpg', 1200, 630);
var ogImageUrl = (/<meta\s+property="og:image"\s+content="([^"]*)"/i.exec(html) || [])[1];
var twImageUrl = (/<meta\s+name="twitter:image"\s+content="([^"]*)"/i.exec(html) || [])[1];
var ogImageW = (/<meta\s+property="og:image:width"\s+content="([^"]*)"/i.exec(html) || [])[1];
var ogImageH = (/<meta\s+property="og:image:height"\s+content="([^"]*)"/i.exec(html) || [])[1];
var ogUrlRe = /\/assets\/img\/og\.jpg(\?v=[A-Za-z0-9._-]+)?$/i;
var ogVer = (ogUrlRe.exec(String(ogImageUrl || '')) || [])[1] || '';
var twVer = (ogUrlRe.exec(String(twImageUrl || '')) || [])[1] || '';
if (!ogUrlRe.test(String(ogImageUrl || ''))) fail('og:image meta does not point to assets/img/og.jpg');
if (!ogUrlRe.test(String(twImageUrl || ''))) fail('twitter:image meta does not point to assets/img/og.jpg');
if (ogImageW !== '1200' || ogImageH !== '630') fail('og:image:width/height (' + ogImageW + 'x' + ogImageH + ') must be 1200x630');
var schemaVer = '';
try {
  var schemaImage = JSON.parse(schemaRaw || '{}').image;
  if (!ogUrlRe.test(String(schemaImage || ''))) fail('#schema-json MusicGroup.image does not point to assets/img/og.jpg');
  else schemaVer = (ogUrlRe.exec(String(schemaImage || '')) || [])[1] || '';
} catch (e) {}

var mainOgMatches = [];
var mainOgRe = /['"]assets\/img\/og\.jpg(\?v=[A-Za-z0-9._-]+)?['"]/gi, mainOgMatch;
while ((mainOgMatch = mainOgRe.exec(mainJs)) !== null) {
  mainOgMatches.push(mainOgMatch[1] || '');
}
if (mainOgMatches.length < 2) fail('assets/js/main.js: expected >= 2 assets/img/og.jpg references');
if (ogVer !== twVer || ogVer !== schemaVer || mainOgMatches.some(function (v) { return v !== ogVer; })) {
  fail('assets/img/og.jpg version suffix out of sync across og:image (' + ogVer + '), twitter:image (' + twVer + '), #schema-json (' + schemaVer + '), and main.js (' + JSON.stringify(mainOgMatches) + ')');
}

var icoSizes = readIcoSizes('favicon.ico');
if (!icoSizes) fail('favicon.ico: missing or invalid multi-resolution ICO header');
else ['16x16', '32x32', '48x48'].forEach(function (sz) {
  if (icoSizes.indexOf(sz) === -1) fail('favicon.ico: missing ' + sz + ' icon directory entry');
});
checkImageDims('favicon-32', 'assets/img/icons/favicon-32.png', 32, 32);
checkImageDims('icon-192-transparent', 'assets/img/icons/icon.png', 192, 192);
checkImageDims('apple-touch-icon', 'assets/img/icons/apple-touch-icon.png', 180, 180);

try {
  var manifest = JSON.parse(fs.readFileSync(path.join(root, 'site.webmanifest'), 'utf8'));
  var mIcons = Array.isArray(manifest.icons) ? manifest.icons : [];
  ['192x192', '512x512'].forEach(function (reqSz) {
    var entry = mIcons.find(function (ic) { return ic && ic.sizes === reqSz; });
    if (!entry || !entry.src) fail('site.webmanifest: missing ' + reqSz + ' icon entry');
    else {
      var parts = reqSz.split('x');
      checkLocalAsset('site.webmanifest ' + reqSz, entry.src);
      checkImageDims('site.webmanifest ' + reqSz, entry.src, +parts[0], +parts[1]);
    }
  });
} catch (e) {
  fail('Could not read or parse site.webmanifest: ' + e.message);
}

try {
  var vercelCfg = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
  var headerRules = Array.isArray(vercelCfg.headers) ? vercelCfg.headers : [];
  function getCacheHeader(sourcePattern) {
    var rule = headerRules.find(function (r) { return r && r.source === sourcePattern; });
    if (!rule || !Array.isArray(rule.headers)) return null;
    var h = rule.headers.find(function (x) { return x && String(x.key || '').toLowerCase() === 'cache-control'; });
    return h ? String(h.value || '') : null;
  }
  var imgCache = getCacheHeader('/assets/img/(.*)');
  var fontCache = getCacheHeader('/assets/fonts/(.*)');
  if (!imgCache || imgCache.indexOf('max-age=86400') === -1) fail('vercel.json: /assets/img/(.*) Cache-Control must include max-age=86400 (got ' + JSON.stringify(imgCache) + ')');
  if (!fontCache || fontCache.indexOf('max-age=2592000') === -1) fail('vercel.json: /assets/fonts/(.*) Cache-Control must include max-age=2592000 (got ' + JSON.stringify(fontCache) + ')');
} catch (e) {
  fail('Could not read or parse vercel.json: ' + e.message);
}

['assets/img/logo.png', 'assets/img/icons/icon.png', 'assets/img/icons/favicon-32.png'].forEach(function (rel) {
  var fringe = countPngWhiteFringe(rel);
  if (fringe === null) fail(rel + ': could not inspect 8-bit RGBA scanlines for white halo fringe');
  else if (fringe > 10) fail(rel + ': white cutout halo regression detected (' + fringe + ' bright fringe pixels > 10)');
});

if (errors.length) {
  console.error('Site check failed:\n- ' + errors.join('\n- '));
  process.exit(1);
}
console.log('OK: syntax, site-data (' + (PL.shows || []).length + ' shows, ' + socialCount + ' social links, ' + (PL.photos || []).length + ' photos, ' + (PL.playlist || []).length + ' playlist tracks), logo/icon hygiene, and copy sync (' + count + ' band members, ' + totalMemberPoses + ' portrait poses) passed.');

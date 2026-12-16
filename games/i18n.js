/* Platform UI follows the browser's primary language. Game IDs, URLs, genre
   IDs, user names and user-written comments are never translated. */
(function () {
  'use strict';
  var language = navigator.language || (navigator.languages && navigator.languages[0]) || 'en';
  var lang = /^ru(?:-|$)/i.test(language) ? 'ru' : 'en';
  document.documentElement.lang = lang;
  function t(en, ru) { return lang === 'ru' ? ru : en; }
  var genres = {
    All: 'Все', Arcade: 'Аркады', Puzzle: 'Головоломки', Runner: 'Раннеры',
    Racing: 'Гонки', Shooter: 'Шутеры', Platformer: 'Платформеры',
    Adventure: 'Приключения', Strategy: 'Стратегии', Roguelike: 'Рогалики',
    Simulation: 'Симуляторы', Rhythm: 'Ритм-игры', Card: 'Карточные',
    Word: 'Словесные', Physics: 'Физика', Multiplayer: 'Мультиплеер',
    Education: 'Обучающие', Casual: 'Казуальные', Horror: 'Хорроры',
    Atmospheric: 'Атмосферные', Experimental: 'Экспериментальные'
  };
  function genre(id) { return lang === 'ru' ? (genres[id] || id) : id; }
  function game(source) {
    var g = Object.assign({}, source), ru = g.i18n && g.i18n.ru || {};
    g.titleEn = source.titleEn || source.title || '';
    g.blurbEn = source.blurbEn || source.blurb || '';
    g.titleRu = ru.title || source.titleRu || source.aka || g.titleEn;
    g.blurbRu = ru.blurb || source.blurbRu || g.blurbEn;
    g.title = t(g.titleEn, g.titleRu);
    g.blurb = t(g.blurbEn, g.blurbRu);
    delete g._hay;
    return g;
  }
  var plurals = new Intl.PluralRules('ru');
  function count(n, one, many, ruForms) {
    if (lang !== 'ru') return ' ' + (n === 1 ? one : many);
    var rule = plurals.select(n);
    return ' ' + ruForms[rule === 'one' ? 0 : rule === 'few' ? 1 : 2];
  }
  function localizePage() {
    if (lang !== 'ru') return;
    document.querySelectorAll('[data-i18n-ru]').forEach(function (el) {
      el.innerHTML = el.getAttribute('data-i18n-ru');
    });
    ['aria-label', 'title', 'placeholder', 'content'].forEach(function (attr) {
      document.querySelectorAll('[data-i18n-ru-' + attr + ']').forEach(function (el) {
        el.setAttribute(attr, el.getAttribute('data-i18n-ru-' + attr));
      });
    });
  }
  window.PLAIR_I18N = { lang: lang, t: t, genre: genre, genresRu: genres, game: game, count: count, localizePage: localizePage };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', localizePage);
  else localizePage();
})();

//
// Sidebar
//
// When the sidebar is hidden, we apply the inert attribute to prevent focus from reaching it. Due to the many states
// the sidebar can have (e.g. static, hidden, expanded), we test for visibility by checking to see if it's placed
// offscreen or not. Then, on resize/transition we make sure to update the attribute accordingly.
//
(() =>
{
  function getSidebar()
  {
    return document.getElementById('sidebar');
  }

  function isSidebarOpen()
  {
    return document.documentElement.classList.contains('sidebar-open');
  }

  function isSidebarVisible()
  {
    return getSidebar().getBoundingClientRect().x >= 0;
  }

  function toggleSidebar(force)
  {
    const isOpen = typeof force === 'boolean' ? force : !isSidebarOpen();
    return document.documentElement.classList.toggle('sidebar-open', isOpen);
  }

  function updateInert()
  {
    getSidebar().inert = !isSidebarVisible();
  }

  // Toggle the menu
  document.addEventListener('click', event =>
  {
    const menuToggle = event.target.closest('#menu-toggle');
    if(!menuToggle)
    {
      return;
    }
    toggleSidebar();
  });

  // Update the sidebar's inert state when the window resizes and when the sidebar transitions
  window.addEventListener('resize', () => toggleSidebar(false));

  document.addEventListener('transitionend', event =>
  {
    const sidebar = event.target.closest('#sidebar');
    if(!sidebar)
    {
      return;
    }
    updateInert();
  });

  // Close when a menu item is selected on mobile
  document.addEventListener('click', event =>
  {
    const sidebar = event.target.closest('#sidebar');
    const link = event.target.closest('a');
    if(!sidebar || !link)
    {
      return;
    }

    if(isSidebarOpen())
    {
      toggleSidebar();
    }
  });

  // Close when open and escape is pressed
  document.addEventListener('keydown', event =>
  {
    if(event.key === 'Escape' && isSidebarOpen())
    {
      event.stopImmediatePropagation();
      toggleSidebar();
    }
  });

  // Close when clicking outside of the sidebar
  document.addEventListener('mousedown', event =>
  {
    if(isSidebarOpen() & !event.target?.closest('#sidebar, #menu-toggle'))
    {
      event.stopImmediatePropagation();
      toggleSidebar();
    }
  });

  updateInert();
})();

//
// Theme selector
//
(() =>
{
  function getTheme()
  {
    return localStorage.getItem('theme') || 'auto';
  }

  let density = localStorage.getItem('theme-density') || 'comfortable';

  function isDark()
  {
    if(theme === 'auto')
    {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return theme === 'dark';
  }

  function setTheme(newTheme)
  {
    theme = newTheme;
    localStorage.setItem('theme', theme);

    // Update the UI
    updateSelection();

    const root = document.documentElement;
    const mode = isDark() ? 'dark' : 'light';
    const apply = () =>
    {
      root.setAttribute('t', 'openbyte');
      root.setAttribute('m', mode);
      root.setAttribute('data-density', density);
      window.dispatchEvent(new CustomEvent('theme-change', {detail: {theme: 'openbyte', mode}}));
    };

    const flipping = root.hasAttribute('m') && root.getAttribute('m') !== mode;
    if(flipping && document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    {
      wipe(apply);
    }
    else
    {
      apply();
    }
  }

  // The new theme spreads out in a circle from the theme selector
  function wipe(apply)
  {
    const rect = document.querySelector('#theme-selector')?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth;
    const y = rect ? rect.top + rect.height / 2 : 0;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

    document.startViewTransition(apply).ready.then(() =>
    {
      document.documentElement.animate(
        {clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`]},
        {duration: 500, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', pseudoElement: '::view-transition-new(root)'},
      );
    });
  }

  function updateSelection()
  {
    const menu = document.querySelector('#theme-selector zn-menu');
    if(!menu)
    {
      return;
    }
    const selected = [theme, `density:${density}`];
    [...menu.querySelectorAll('zn-menu-item')].map(item => (item.checked = selected.includes(item.getAttribute('value'))));
  }

  let theme = getTheme();

  // Selection is not preserved when changing page, so update when opening dropdown
  document.addEventListener('zn-show', event =>
  {
    const themeSelector = event.target.closest('#theme-selector');
    if(!themeSelector)
    {
      return;
    }
    updateSelection();
  });

  // Listen for selections
  document.addEventListener('zn-menu-select', event =>
  {
    const menu = event.target.closest('#theme-selector zn-menu');
    if(!menu)
    {
      return;
    }
    const value = event.detail.element.value;
    if(value.startsWith('density:'))
    {
      density = value.slice(8);
      localStorage.setItem('theme-density', density);
      setTheme(theme);
    }
    else
    {
      setTheme(value);
    }
  });

  // Update the theme when the preference changes
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => setTheme(theme));

  // Toggle with backslash; T then D or L picks dark or light
  let pressedT = 0;
  document.addEventListener('keydown', event =>
  {
    if(
      event.metaKey || event.ctrlKey || event.altKey ||
      event.composedPath().some(el => ['input', 'textarea'].includes(el?.tagName?.toLowerCase()) || el?.isContentEditable)
    )
    {
      return;
    }

    const key = event.key.toLowerCase();
    const afterT = Date.now() - pressedT < 1000;
    pressedT = key === 't' ? Date.now() : 0;

    if(event.key === '\\')
    {
      event.preventDefault();
      setTheme(isDark() ? 'light' : 'dark');
    }
    else if(afterT && (key === 'd' || key === 'l'))
    {
      event.preventDefault();
      setTheme(key === 'd' ? 'dark' : 'light');
    }
  });

  // Set the initial theme and sync the UI
  setTheme(theme);
})();

//
// Open details when printing
//
(() =>
{
  const detailsOpenOnPrint = new Set();

  window.addEventListener('beforeprint', () =>
  {
    detailsOpenOnPrint.clear();
    document.querySelectorAll('details').forEach(details =>
    {
      if(details.open)
      {
        detailsOpenOnPrint.add(details);
      }
      details.open = true;
    });
  });

  window.addEventListener('afterprint', () =>
  {
    document.querySelectorAll('details').forEach(details =>
    {
      details.open = detailsOpenOnPrint.has(details);
    });
    detailsOpenOnPrint.clear();
  });
})();

//
// Smooth links
//
(() =>
{
  document.addEventListener('click', event =>
  {
    const link = event.target.closest('a');
    const id = (link?.hash ?? '').slice(1);
    const isFragment = link?.hasAttribute('href') && link?.getAttribute('href').startsWith('#');

    if(!link || !isFragment || link.getAttribute('data-smooth-link') === 'false')
    {
      return;
    }

    // Scroll to the top
    if(link.hash === '')
    {
      event.preventDefault();
      document.querySelector('main').scroll({top: 0, behavior: 'smooth'});
      history.pushState(undefined, undefined, location.pathname);
    }

    // Scroll to an id
    if(id)
    {
      const target = document.getElementById(id);

      if(target)
      {
        event.preventDefault();
        target.scrollIntoView({behavior: 'smooth', block: 'start'});
        history.pushState(undefined, undefined, `#${id}`);
      }
    }
  });
})();

//
// Table of Contents scrollspy
//
(() =>
{
  // This will be stale if its not a function.
  const getLinks = () => [...document.querySelectorAll('.content__toc a')];
  const linkTargets = new Map();
  const visibleTargets = new Map();
  const observer = new IntersectionObserver(handleIntersect, {
    rootMargin: '-100px 0px -66%',
    threshold: [0, 0.25, 0.5, 0.75, 1]
  });

  function handleIntersect(entries)
  {
    entries.forEach(entry =>
    {
      // Remember which targets are visible and their position
      if(entry.isIntersecting)
      {
        visibleTargets.set(entry.target, entry.boundingClientRect.top);
      }
      else
      {
        visibleTargets.delete(entry.target);
      }
    });

    updateActiveLinks();
  }

  function updateActiveLinks()
  {
    const links = getLinks();

    // If no targets are visible, remove all active states
    if(visibleTargets.size === 0)
    {
      links.forEach(el => el.classList.remove('active'));
      return;
    }

    // Find the target closest to the top of the viewport
    let closestTarget = null;
    let closestDistance = Infinity;

    visibleTargets.forEach((top, target) =>
    {
      const distance = Math.abs(top);
      if(distance < closestDistance)
      {
        closestDistance = distance;
        closestTarget = target;
      }
    });

    // Activate the link corresponding to the closest target
    links.forEach(link =>
    {
      const target = linkTargets.get(link);
      link.classList.toggle('active', target === closestTarget);
    });
  }

  // Observe link targets
  function observeLinks()
  {
    // Clear existing observations
    visibleTargets.clear();
    linkTargets.forEach((target) => observer.unobserve(target));

    getLinks().forEach(link =>
    {
      const hash = link.hash.slice(1);
      const target = hash ? document.getElementById(hash) : null;

      if(target)
      {
        linkTargets.set(link, target);
        observer.observe(target);
      }
    });
  }

  observeLinks();

  document.addEventListener('turbo:load', () =>
  {
    observeLinks();
    updateActiveLinks();
  });
})();

//
// Focus the content scroller, so arrow keys and Page Down scroll it before anything is clicked
//
document.addEventListener('turbo:load', () =>
{
  if(document.activeElement === document.body)
  {
    document.querySelector('main')?.focus({preventScroll: true});
  }
});

//
// Restore the content scroller on back/forward; Turbo only restores the window, which no longer scrolls
//
(() =>
{
  const positions = new Map();
  const entry = () => history.state?.turbo?.restorationIdentifier;
  let restoring = false;

  document.addEventListener('scroll', event =>
  {
    if(event.target.matches?.('main') && entry())
    {
      positions.set(entry(), event.target.scrollTop);
    }
  }, {capture: true, passive: true});

  document.addEventListener('turbo:visit', event =>
  {
    restoring = event.detail.action === 'restore';
  });

  document.addEventListener('turbo:load', () =>
  {
    if(restoring && positions.has(entry()))
    {
      document.querySelector('main').scrollTop = positions.get(entry());
    }
    restoring = false;
  });
})();

//
// Show custom versions in the sidebar
//
(() =>
{
  function updateVersion()
  {
    const el = document.querySelector('.sidebar-version');
    if(!el)
    {
      return;
    }

    if(location.hostname === 'next.zinc.style')
    {
      el.textContent = 'Next';
    }
    if(location.hostname === 'localhost')
    {
      el.textContent = 'Development';
    }
  }

  updateVersion();

  document.addEventListener('turbo:load', updateVersion);
})();

//
// Show query on query builder example
//
(() =>
{
  ['click', 'keyup'].forEach(function (evt)
  {
    document.addEventListener(evt, function (e)
    {
      if(!document.getElementById('query-string-example'))
      {
        return;
      }
      const target = e.target;

      if(target.id === 'query-string-example')
      {
        document.querySelector('.query-string').innerText = target.value;
      }
    });
  });
})();

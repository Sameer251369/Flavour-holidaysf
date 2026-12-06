import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  RouterContext,
  isExternalHref,
  parseLocation,
  scrollToElementId,
  useRouter,
} from '../utils/routerContext';

const getBrowserLocation = () => {
  if (typeof window === 'undefined') {
    return { pathname: '/', search: '', hash: '' };
  }
  return parseLocation(
    `${window.location.pathname}${window.location.search}${window.location.hash}`
  );
};

export const RouterProvider = ({ initialUrl, children }) => {
  const [location, setLocation] = useState(() =>
    initialUrl
      ? { ...parseLocation(initialUrl), state: null }
      : { ...getBrowserLocation(), state: null }
  );

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const handlePopState = () => {
      const next = getBrowserLocation();
      setLocation({ ...next, state: window.history.state });
      if (next.hash) {
        const id = decodeURIComponent(next.hash.slice(1));
        window.requestAnimationFrame(() => scrollToElementId(id));
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((to, options = {}) => {
    const { replace = false, state = null, scroll = true } = options;

    if (typeof window === 'undefined') {
      setLocation({ ...parseLocation(to), state });
      return;
    }

    if (isExternalHref(to)) {
      window.location.assign(to);
      return;
    }

    const next = parseLocation(to);
    const nextUrl = `${next.pathname}${next.search}${next.hash}`;
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;

    if (currentUrl !== nextUrl) {
      if (replace) {
        window.history.replaceState(state, '', nextUrl);
      } else {
        window.history.pushState(state, '', nextUrl);
      }
    }

    setLocation({ ...next, state });

    if (next.hash) {
      const targetId = decodeURIComponent(next.hash.slice(1));
      window.requestAnimationFrame(() => {
        if (!scrollToElementId(targetId)) {
          window.setTimeout(() => scrollToElementId(targetId), 120);
        }
      });
    } else if (scroll) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const value = useMemo(
    () => ({
      pathname: location.pathname,
      search: location.search,
      hash: location.hash,
      state: location.state,
      navigate,
    }),
    [location.pathname, location.search, location.hash, location.state, navigate]
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
};

export const Link = ({ href = '/', onClick, replace = false, target, download, ...props }) => {
  const { navigate } = useRouter();

  const handleClick = (event) => {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      target === '_blank' ||
      download != null ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0 ||
      isExternalHref(href)
    ) {
      return;
    }

    event.preventDefault();
    navigate(href, { replace });
  };

  return <a href={href} target={target} download={download} onClick={handleClick} {...props} />;
};


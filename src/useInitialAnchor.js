import {useLayoutEffect} from 'react';

// React mounts fragment targets after the browser first parses the document.
export default function useInitialAnchor() {
  useLayoutEffect(() => {
    const target = document.getElementById(location.hash.slice(1));
    if (!target) return;
    target.setAttribute('tabindex', '-1');
    target.focus({preventScroll: true});
    target.scrollIntoView({behavior: 'instant'});
  }, []);
}

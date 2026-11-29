import { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard, Platform, type HostInstance, type KeyboardEvent } from 'react-native';

/** Measures how much of a view the Android or iOS keyboard covers. */
export function useKeyboardInset() {
  const ref = useRef<HostInstance>(null);
  const [inset, setInset] = useState(0);
  const keyboardTop = useRef<number | null>(null);

  const update = useCallback(() => {
    const top = keyboardTop.current;
    if (top == null) {
      setInset(0);
      return;
    }
    ref.current?.measureInWindow((_x, y, _w, h) => {
      setInset(Math.max(0, Math.round(y + h - top)));
    });
  }, []);

  useEffect(() => {
    const onShow = (e: KeyboardEvent) => {
      keyboardTop.current = e.endCoordinates.screenY;
      update();
    };
    const onHide = () => {
      keyboardTop.current = null;
      setInset(0);
    };
    const showEvt = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvt = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const subs = [Keyboard.addListener(showEvt, onShow), Keyboard.addListener(hideEvt, onHide)];
    return () => subs.forEach((sub) => sub.remove());
  }, [update]);

  return { ref, inset };
}

// A small pill that rises in near the bottom to confirm something that happened off-screen, like a
// rating posting as the rate sheet closes. It says what happened and where it landed, then
// tucks itself away. Tap it to go to what it's about.
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { color, font } from '../theme';
import { Icon } from './Icon';
import { Presence } from './motion';
import { Score, T, Tap } from './ui';

type Toast = { title: string; sub?: string; score?: number; onPress?: () => void };

const ToastContext = createContext<(t: Toast) => void>(() => {});

const SHOW_MS = 3200;

export function ToastProvider({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<(Toast & { key: number }) | null>(null);
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback((t: Toast) => {
    if (timer.current) clearTimeout(timer.current);
    setToast({ ...t, key: Date.now() });
    setOpen(true);
    timer.current = setTimeout(() => setOpen(false), SHOW_MS);
  }, []);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      {/* Sits just above the tab bar, clear of every screen's top controls. */}
      <View pointerEvents="box-none" style={{ position: 'absolute', left: 16, right: 16, bottom: Math.max(insets.bottom, 8) + 76, alignItems: 'center', zIndex: 100 }}>
        {toast && (
          <Presence key={toast.key} show={open} origin="bottom center" ms={260} rise={10}>
            <Tap
              onPress={() => {
                setOpen(false);
                toast.onPress?.();
              }}
              accessibilityLabel={[toast.title, toast.sub].filter(Boolean).join('. ')}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
                minHeight: 52,
                maxWidth: 360,
                paddingLeft: toast.score != null ? 8 : 16,
                paddingRight: 12,
                paddingVertical: 8,
                borderRadius: 26,
                borderWidth: 1,
                borderColor: color.line,
                backgroundColor: color.white,
                boxShadow: '0 10px 30px rgba(25,25,25,0.14), 0 2px 6px rgba(25,25,25,0.06)',
              }}
            >
              {toast.score != null && <Score value={toast.score} size="sm" />}
              <View style={{ flexShrink: 1 }}>
                <T numberOfLines={1} style={{ fontFamily: font.bold, fontSize: 14, lineHeight: 18 }}>
                  {toast.title}
                </T>
                {toast.sub ? (
                  <T numberOfLines={1} style={{ fontSize: 13, lineHeight: 17, color: color.inkSoft }}>
                    {toast.sub}
                  </T>
                ) : null}
              </View>
              {toast.onPress && <Icon name="chevronRight" size={16} color={color.inkSoft} />}
            </Tap>
          </Presence>
        )}
      </View>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

import { Text } from 'react-native';

import { Button } from '@/components/ds/button';
import { Overlay } from '@/components/ds/overlay';
import { LEAVE_SESSION_MESSAGE, LEAVE_SESSION_TITLE } from '@/features/question/question';
import { useTheme } from '@/theme';

type LeaveSessionOverlayProps = {
  visible: boolean;
  onLeave: () => void;
  /** "Seguir jugando", the veil or the system back button. */
  onStay: () => void;
};

/**
 * "¿Salir de la sesión?" (DS Overlay, H11 close button; what happens when coming back is
 * H16). The question timer keeps running on the server while it is open.
 */
export function LeaveSessionOverlay({ visible, onLeave, onStay }: LeaveSessionOverlayProps) {
  const { colors, typography } = useTheme();
  return (
    <Overlay
      visible={visible}
      title={LEAVE_SESSION_TITLE}
      onDismiss={onStay}
      actions={
        <>
          <Button label="Salir" variant="coral" onPress={onLeave} />
          <Button label="Seguir jugando" variant="neutral" onPress={onStay} />
        </>
      }>
      <Text style={[typography.body, { color: colors['text-muted'] }]}>{LEAVE_SESSION_MESSAGE}</Text>
    </Overlay>
  );
}

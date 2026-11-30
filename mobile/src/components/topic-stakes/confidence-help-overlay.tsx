import { Text, View } from 'react-native';

import { Button } from '@/components/ds/button';
import { Overlay } from '@/components/ds/overlay';
import { useTheme } from '@/theme';

// Copy of resolution R8 (DS "Overlay", "Ayuda de la confianza").
const HELP_LINES = [
  'Ganar la sesión: si hoy acertás más que el resto, cobrás tu monto por el multiplicador.',
  'Acertar al menos X de las 7: elegí cuántas creés que vas a acertar; cuanto más alto, más paga.',
  'Los pulsos que pongas se reservan al tocar Jugar la sesión. Poner 0 también vale.',
];

/** Help of the "?" button: three lines and a single `neutral` "Entendido". */
export function ConfidenceHelpOverlay({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { colors, space, typography } = useTheme();
  return (
    <Overlay
      visible={visible}
      title="¿Cómo funciona la confianza?"
      onDismiss={onClose}
      actions={<Button label="Entendido" variant="neutral" onPress={onClose} />}>
      <View style={{ gap: space['space-3'] }}>
        {HELP_LINES.map((line) => (
          <Text key={line} style={[typography.body, { color: colors.text }]}>
            {line}
          </Text>
        ))}
      </View>
    </Overlay>
  );
}

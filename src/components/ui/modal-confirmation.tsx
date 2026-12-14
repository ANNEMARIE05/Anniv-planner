import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppIcon } from '@/components/ui/app-icon';
import { BoutonPrincipal } from '@/components/ui/bouton-principal';
import { Fonts, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ConfirmationDialog = {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm?: () => void;
};

type Props = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onClose: () => void;
  onConfirm?: () => void;
};

export function ModalConfirmation({
  visible,
  title,
  message,
  confirmLabel = 'Confirmer',
  cancelLabel = 'Annuler',
  destructive,
  onClose,
  onConfirm,
}: Props) {
  const theme = useTheme();
  const hasChoice = Boolean(onConfirm);

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <Pressable style={[styles.overlay, { backgroundColor: theme.overlay }]} onPress={onClose}>
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={[
            styles.card,
            {
              backgroundColor: theme.backgroundElement,
              borderColor: theme.border,
            },
          ]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.text, fontFamily: Fonts.bold }]}>
              {title}
            </Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <AppIcon name="x" size={18} color={theme.textSecondary} />
            </Pressable>
          </View>

          <Text style={[styles.sub, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
            {message}
          </Text>

          <View style={styles.actions}>
            {hasChoice ? (
              <>
                <BoutonPrincipal
                  label={cancelLabel}
                  variant="ghost"
                  size="sm"
                  onPress={onClose}
                  style={{ flex: 1 }}
                />
                <BoutonPrincipal
                  label={confirmLabel}
                  variant={destructive ? 'danger' : 'primary'}
                  size="sm"
                  onPress={() => {
                    onClose();
                    onConfirm?.();
                  }}
                  style={{ flex: 1 }}
                />
              </>
            ) : (
              <BoutonPrincipal label={confirmLabel} size="sm" onPress={onClose} style={{ flex: 1 }} />
            )}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.four,
  },
  card: {
    width: '100%',
    maxWidth: Math.min(420, MaxContentWidth),
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.four - 4,
    gap: Spacing.three,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: { fontSize: 17, letterSpacing: -0.3, flex: 1 },
  sub: { fontSize: 14, lineHeight: 21 },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
});

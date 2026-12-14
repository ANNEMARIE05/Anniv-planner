import { Image } from 'expo-image';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { AppIcon } from '@/components/ui/app-icon';
import { BoutonPrincipal } from '@/components/ui/bouton-principal';
import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  CREDITS_PAR_PACK,
  FONDS_PAR_PACK,
  PRIX_PACK_FCFA,
} from '@/lib/quota-cartes';

type Mode = 'cartes' | 'fond';

type Props = {
  visible: boolean;
  mode?: Mode;
  onClose: () => void;
  onPayer: () => void;
};

export function ModalPaywallCarte({ visible, mode = 'cartes', onClose, onPayer }: Props) {
  const theme = useTheme();
  const isFond = mode === 'fond';

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <Pressable style={[styles.overlay, { backgroundColor: theme.overlay }]} onPress={onClose}>
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={[
            styles.card,
            { backgroundColor: theme.backgroundElement, borderColor: theme.border },
          ]}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.text, fontFamily: Fonts.bold }]}>
              {isFond ? 'Fonds personnalisés' : 'Quota journalier atteint'}
            </Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <AppIcon name="x" size={18} color={theme.textSecondary} />
            </Pressable>
          </View>

          <Text style={[styles.sub, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
            {isFond
              ? `Votre premier fond photo est offert. Débloquez ${FONDS_PAR_PACK} emplacements supplémentaires.`
              : `Vos souhaits gratuits du jour sont utilisés. Rechargez ${CREDITS_PAR_PACK} nouveaux messages ou cartes.`}
          </Text>

          <View
            style={[
              styles.priceBox,
              { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
            ]}>
            <Text style={[styles.price, { color: theme.text, fontFamily: Fonts.bold }]}>
              {PRIX_PACK_FCFA} FCFA
            </Text>
            <Text style={{ color: theme.textSecondary, fontSize: 13, fontFamily: Fonts.medium }}>
              {isFond ? `Pack de ${FONDS_PAR_PACK} fonds photo` : `Pack de ${CREDITS_PAR_PACK} souhaits`}
            </Text>
          </View>

          <View style={styles.actions}>
            <BoutonPrincipal
              label={
                isFond
                  ? `Débloquer (${PRIX_PACK_FCFA} FCFA)`
                  : `Recharger (${PRIX_PACK_FCFA} FCFA)`
              }
              onPress={onPayer}
            />
            <BoutonPrincipal label="Plus tard" variant="ghost" size="sm" onPress={onClose} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

/** Aperçu miniature d’un fond perso (photo importée). */
export function FondPersoThumb({ uri, size = 70 }: { uri: string; size?: number }) {
  return (
    <Image
      source={{ uri }}
      style={{ width: size, height: size * 0.76, borderRadius: Radius.sm }}
      contentFit="cover"
    />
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
    maxWidth: 420,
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
  title: { fontSize: 18, letterSpacing: -0.3 },
  sub: { fontSize: 14, lineHeight: 20 },
  priceBox: {
    width: '100%',
    borderRadius: Radius.md,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: Spacing.three,
    alignItems: 'center',
    gap: 3,
  },
  price: { fontSize: 24, letterSpacing: -0.5, fontVariant: ['tabular-nums'] },
  actions: { gap: 8 },
});

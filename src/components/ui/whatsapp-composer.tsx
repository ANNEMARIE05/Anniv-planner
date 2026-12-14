import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { AppIcon } from '@/components/ui/app-icon';
import { CARTE_FONDS, Fonts, Radius, type CarteThemeId } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const WHATSAPP_EMOJIS = [
  '🎂', '🎉', '🥳', '❤️', '😍', '🥰', '🙌', '🥂',
  '✨', '💐', '🎁', '🎈', '😊', '😂', '🙏', '🌟',
  '👑', '🎶', '💃', '🫶', '🎊', '🕯️', '🌸', '💖',
] as const;

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onSubmit: () => void;
  onPressMic?: () => void;
  onPressCamera?: () => void;
  onSelectCardTheme?: (themeId: Exclude<CarteThemeId, 'perso'>) => void;
  selectedCardTheme?: CarteThemeId;
  onPressCustomizeCard?: () => void;
  multiline?: boolean;
  alwaysShowSend?: boolean;
  submitLabel?: string;
  recording?: boolean;
  surfaceTint?: 'whatsapp' | 'app';
};

/**
 * Barre de saisie façon WhatsApp : icône smiley (tiroir d’emojis), champ texte arrondi,
 * trombone (joindre/changer la jolie carte), appareil photo et bouton rond vert micro/envoi.
 */
export function WhatsAppComposer({
  value,
  onChangeText,
  placeholder = 'Message',
  onSubmit,
  onPressMic,
  onPressCamera,
  onSelectCardTheme,
  selectedCardTheme,
  onPressCustomizeCard,
  multiline = true,
  alwaysShowSend = false,
  submitLabel = 'Envoyer le message',
  recording = false,
  surfaceTint = 'whatsapp',
}: Props) {
  const theme = useTheme();
  const [openTray, setOpenTray] = useState<'none' | 'emoji' | 'attach'>('none');

  const hasText = value.trim().length > 0;
  const showSendIcon = alwaysShowSend || hasText;

  const hapticTap = () => {
    try {
      void Haptics.selectionAsync();
    } catch {
      // ignore
    }
  };

  const toggleTray = (tray: 'emoji' | 'attach') => {
    hapticTap();
    setOpenTray((prev) => (prev === tray ? 'none' : tray));
  };

  const insertEmoji = (emoji: string) => {
    hapticTap();
    onChangeText(`${value}${emoji}`);
  };

  const handlePrimaryAction = () => {
    if (showSendIcon) {
      if (!hasText && !alwaysShowSend) return;
      onSubmit();
      setOpenTray('none');
      return;
    }
    if (onPressMic) {
      onPressMic();
    }
  };

  const pillBg =
    surfaceTint === 'whatsapp'
      ? '#FFFFFF'
      : theme.backgroundElement;
  const pillBorder =
    surfaceTint === 'whatsapp'
      ? '#DDDAD4'
      : theme.borderStrong;
  const iconMuted =
    surfaceTint === 'whatsapp'
      ? '#54656F'
      : theme.textSecondary;
  const inputColor =
    surfaceTint === 'whatsapp'
      ? '#111B21'
      : theme.text;
  const placeholderColor =
    surfaceTint === 'whatsapp'
      ? '#7B8A93'
      : theme.textTertiary;

  return (
    <View style={styles.wrap}>
      {openTray === 'emoji' ? (
        <View
          style={[
            styles.tray,
            {
              backgroundColor: surfaceTint === 'whatsapp' ? '#F8F6F2' : theme.backgroundElement,
              borderColor: pillBorder,
            },
          ]}>
          <View style={styles.trayHead}>
            <Text style={[styles.trayTitle, { color: iconMuted, fontFamily: Fonts.semibold }]}>
              Emojis festifs
            </Text>
            <Pressable onPress={() => setOpenTray('none')} hitSlop={8}>
              <AppIcon name="x" size={14} color={iconMuted} />
            </Pressable>
          </View>
          <View style={styles.emojiGrid}>
            {WHATSAPP_EMOJIS.map((emoji) => (
              <Pressable
                key={emoji}
                onPress={() => insertEmoji(emoji)}
                style={({ pressed }) => [
                  styles.emojiBtn,
                  {
                    backgroundColor: pressed ? 'rgba(0,168,132,0.12)' : 'transparent',
                  },
                ]}>
                <Text style={styles.emojiGlyph}>{emoji}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      {openTray === 'attach' ? (
        <View
          style={[
            styles.tray,
            {
              backgroundColor: surfaceTint === 'whatsapp' ? '#F8F6F2' : theme.backgroundElement,
              borderColor: pillBorder,
            },
          ]}>
          <View style={styles.trayHead}>
            <Text style={[styles.trayTitle, { color: iconMuted, fontFamily: Fonts.semibold }]}>
              Joindre une jolie carte
            </Text>
            <Pressable onPress={() => setOpenTray('none')} hitSlop={8}>
              <AppIcon name="x" size={14} color={iconMuted} />
            </Pressable>
          </View>

          {onSelectCardTheme ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.cardStrip}>
              {CARTE_FONDS.map((card) => {
                const active = selectedCardTheme === card.id;
                return (
                  <Pressable
                    key={card.id}
                    onPress={() => {
                      hapticTap();
                      onSelectCardTheme(card.id);
                      setOpenTray('none');
                    }}
                    style={[
                      styles.cardOption,
                      {
                        borderColor: active ? '#00A884' : pillBorder,
                        backgroundColor: active ? '#E7F8F3' : '#FFFFFF',
                      },
                    ]}>
                    <Image source={card.image} style={styles.cardThumb} contentFit="cover" />
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.cardLabel,
                        {
                          color: active ? '#007A5E' : '#263238',
                          fontFamily: active ? Fonts.bold : Fonts.medium,
                        },
                      ]}>
                      {card.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : null}

          <View style={styles.attachQuickRow}>
            {onPressCustomizeCard ? (
              <Pressable
                onPress={() => {
                  hapticTap();
                  setOpenTray('none');
                  onPressCustomizeCard();
                }}
                style={[styles.attachQuickBtn, { borderColor: pillBorder, backgroundColor: '#FFFFFF' }]}>
                <View style={[styles.attachBadge, { backgroundColor: '#FCE7F3' }]}>
                  <AppIcon name="image" size={14} color="#DB2777" />
                </View>
                <Text style={[styles.attachQuickText, { color: '#1F2937', fontFamily: Fonts.semibold }]}>
                  Studio carte
                </Text>
              </Pressable>
            ) : null}
            {onPressCamera ? (
              <Pressable
                onPress={() => {
                  hapticTap();
                  setOpenTray('none');
                  onPressCamera();
                }}
                style={[styles.attachQuickBtn, { borderColor: pillBorder, backgroundColor: '#FFFFFF' }]}>
                <View style={[styles.attachBadge, { backgroundColor: '#E0F2FE' }]}>
                  <AppIcon name="camera" size={14} color="#0284C7" />
                </View>
                <Text style={[styles.attachQuickText, { color: '#1F2937', fontFamily: Fonts.semibold }]}>
                  Photo / Carte
                </Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      ) : null}

      <View style={styles.barRow}>
        <View
          style={[
            styles.pill,
            {
              backgroundColor: pillBg,
              borderColor: pillBorder,
            },
          ]}>
          <Pressable
            onPress={() => toggleTray('emoji')}
            hitSlop={6}
            accessibilityRole="button"
            accessibilityLabel="Ouvrir les emojis"
            style={styles.iconBtn}>
            <AppIcon
              name="smile"
              size={21}
              color={openTray === 'emoji' ? '#00A884' : iconMuted}
            />
          </Pressable>

          <TextInput
            value={value}
            onChangeText={onChangeText}
            multiline={multiline}
            placeholder={placeholder}
            placeholderTextColor={placeholderColor}
            onSubmitEditing={!multiline ? handlePrimaryAction : undefined}
            style={[
              styles.input,
              Platform.OS === 'web' && (styles.webNoOutline as object),
              {
                color: inputColor,
                fontFamily: Fonts.regular,
              },
            ]}
          />

          <View style={styles.rightIcons}>
            <Pressable
              onPress={() => toggleTray('attach')}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel="Joindre une carte d'anniversaire"
              style={styles.iconBtn}>
              <AppIcon
                name="paperclip"
                size={20}
                color={openTray === 'attach' ? '#00A884' : iconMuted}
              />
            </Pressable>

            {onPressCamera ? (
              <Pressable
                onPress={() => {
                  hapticTap();
                  onPressCamera();
                }}
                hitSlop={6}
                accessibilityRole="button"
                accessibilityLabel="Ajouter une photo"
                style={styles.iconBtn}>
                <AppIcon name="camera" size={20} color={iconMuted} />
              </Pressable>
            ) : null}
          </View>
        </View>

        <Pressable
          onPress={handlePrimaryAction}
          accessibilityRole="button"
          accessibilityLabel={showSendIcon ? submitLabel : 'Enregistrer un vocal festif'}
          style={({ pressed }) => [
            styles.actionCircle,
            {
              backgroundColor: recording ? '#DC2626' : '#00A884',
              transform: [{ scale: pressed ? 0.94 : 1 }],
            },
          ]}>
          <AppIcon
            name={showSendIcon ? 'send' : 'mic'}
            size={19}
            color="#FFFFFF"
            strokeWidth={2.1}
          />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 8,
  },
  tray: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: 10,
    gap: 8,
  },
  trayHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  trayTitle: {
    fontSize: 12,
  },
  emojiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  emojiBtn: {
    width: '12.5%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.sm,
  },
  emojiGlyph: {
    fontSize: 20,
  },
  cardStrip: {
    gap: 8,
    paddingVertical: 2,
  },
  cardOption: {
    width: 86,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    padding: 5,
    gap: 4,
    alignItems: 'center',
  },
  cardThumb: {
    width: 74,
    height: 54,
    borderRadius: Radius.sm,
  },
  cardLabel: {
    fontSize: 11,
  },
  attachQuickRow: {
    flexDirection: 'row',
    gap: 8,
  },
  attachQuickBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  attachBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  attachQuickText: {
    fontSize: 12.5,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  pill: {
    flex: 1,
    minWidth: 0,
    minHeight: 44,
    maxHeight: 124,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 8,
    paddingVertical: 4,
    gap: 4,
  },
  iconBtn: {
    width: 34,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
  },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 36,
    maxHeight: 112,
    fontSize: 14.5,
    lineHeight: 20,
    paddingVertical: 7,
    paddingHorizontal: 2,
  },
  rightIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionCircle: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  webNoOutline: {
    outlineWidth: 0,
    outlineStyle: 'none',
  } as unknown as Record<string, unknown>,
});

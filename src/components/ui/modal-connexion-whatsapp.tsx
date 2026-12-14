import { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import Svg, { Rect } from 'react-native-svg';

import { AppIcon } from '@/components/ui/app-icon';
import { BoutonPrincipal } from '@/components/ui/bouton-principal';
import { Fonts, MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { MOCK_WHATSAPP_CONTACTS, MOCK_WHATSAPP_GROUPES } from '@/data/mock-whatsapp';
import { useTheme } from '@/hooks/use-theme';
import { useAnniversaireStore } from '@/store/anniversaire-store';

type Props = {
  visible: boolean;
  onClose: () => void;
};

const QR_CELLS = [
  '111111101011001111111',
  '100000100110101000001',
  '101110101101001011101',
  '101110100010101011101',
  '101110101011001011101',
  '100000100100101000001',
  '111111101010101111111',
  '000000001101000000000',
  '101101110110110101101',
  '010010001001001010010',
  '110111101110111011011',
  '001000010001000100100',
  '101110111010110111010',
  '000000001011010001001',
  '111111100100101011101',
  '100000101110010100010',
  '101110100011101110111',
  '101110101100010011001',
  '101110100110101100110',
  '100000101001010010101',
  '111111100110101101011',
];

function QrCodeVisuel({ color }: { color: string }) {
  const size = 147;
  const cell = 7;
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {QR_CELLS.map((row, y) =>
        row.split('').map((v, x) =>
          v === '1' ? (
            <Rect
              key={`${x}-${y}`}
              x={x * cell}
              y={y * cell}
              width={cell - 0.6}
              height={cell - 0.6}
              rx={1}
              fill={color}
            />
          ) : null,
        ),
      )}
    </Svg>
  );
}

export function ModalConnexionWhatsApp({ visible, onClose }: Props) {
  const whatsapp = useAnniversaireStore((s) => s.preferences.whatsapp);

  if (!visible) return null;

  return (
    <ModalConnexionWhatsAppInner
      key={`${whatsapp?.connecte ? 'on' : 'off'}-${whatsapp?.numero ?? ''}`}
      onClose={onClose}
    />
  );
}

function ModalConnexionWhatsAppInner({ onClose }: { onClose: () => void }) {
  const theme = useTheme();
  const whatsapp = useAnniversaireStore((s) => s.preferences.whatsapp);
  const connecterWhatsApp = useAnniversaireStore((s) => s.connecterWhatsApp);
  const deconnecterWhatsApp = useAnniversaireStore((s) => s.deconnecterWhatsApp);
  const toggleEnvoiAutoWhatsApp = useAnniversaireStore((s) => s.toggleEnvoiAutoWhatsApp);

  const connecte = !!whatsapp?.connecte;
  const [modeAppairage, setModeAppairage] = useState<'code' | 'qr'>('code');
  const [edition, setEdition] = useState(!connecte);
  const [numero, setNumero] = useState(whatsapp?.numero ?? '+33 6 12 48 90 34');
  const [pairingCode, setPairingCode] = useState('SOUH · 4829');
  const [connexionEnCours, setConnexionEnCours] = useState(false);

  const regenererCode = () => {
    const num = Math.floor(1000 + Math.random() * 8999);
    setPairingCode(`SOUH · ${num}`);
  };

  const handleConnect = () => {
    setConnexionEnCours(true);
    setTimeout(() => {
      connecterWhatsApp(numero, 'WhatsApp · Appareil lié');
      setConnexionEnCours(false);
      setEdition(false);
    }, 350);
  };

  const handleDisconnect = () => {
    deconnecterWhatsApp();
    setEdition(true);
  };

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View
          style={[
            styles.sheet,
            { backgroundColor: theme.background, borderColor: theme.border },
          ]}>
          <View style={[styles.header, { borderBottomColor: theme.border }]}>
            <View style={styles.headerLeft}>
              <View
                style={[
                  styles.headerIcon,
                  {
                    backgroundColor: connecte ? theme.successSoft : theme.surfaceMuted,
                    borderColor: connecte ? `${theme.success}35` : theme.border,
                  },
                ]}>
                <AppIcon
                  name="message"
                  size={17}
                  color={connecte ? theme.success : theme.textSecondary}
                />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={[styles.title, { color: theme.text, fontFamily: Fonts.bold }]}>
                  Connexion WhatsApp
                </Text>
                <Text
                  numberOfLines={1}
                  style={[styles.sub, { color: theme.textSecondary, fontFamily: Fonts.regular }]}>
                  Envoi direct aux contacts et groupes le jour J
                </Text>
              </View>
            </View>
            <Pressable
              onPress={onClose}
              hitSlop={8}
              style={[
                styles.closeBtn,
                { backgroundColor: theme.backgroundElement, borderColor: theme.border },
              ]}>
              <AppIcon name="x" size={16} color={theme.text} />
            </Pressable>
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled>
            {connecte && !edition ? (
              <>
                <View
                  style={[
                    styles.connectedCard,
                    {
                      backgroundColor: theme.successSoft,
                      borderColor: `${theme.success}40`,
                    },
                  ]}>
                  <View style={styles.connectedTop}>
                    <View style={[styles.checkDot, { backgroundColor: theme.success }]}>
                      <AppIcon name="check" size={13} color="#FFFFFF" strokeWidth={2.4} />
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text
                        style={[
                          styles.connectedTitle,
                          { color: theme.success, fontFamily: Fonts.bold },
                        ]}>
                        WhatsApp connecté
                      </Text>
                      <Text
                        style={[
                          styles.connectedMeta,
                          { color: theme.text, fontFamily: Fonts.semibold },
                        ]}>
                        {whatsapp?.numero}
                      </Text>
                    </View>
                  </View>
                  <Text
                    style={[
                      styles.connectedSub,
                      { color: theme.textSecondary, fontFamily: Fonts.regular },
                    ]}>
                    {whatsapp?.appareil} · {MOCK_WHATSAPP_GROUPES.length} groupes et{' '}
                    {MOCK_WHATSAPP_CONTACTS.length} contacts synchronisés
                  </Text>
                </View>

                <View
                  style={[
                    styles.toggleCard,
                    { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                  ]}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text
                      style={[
                        styles.toggleTitle,
                        { color: theme.text, fontFamily: Fonts.semibold },
                      ]}>
                      Envoi automatique sans intervention
                    </Text>
                    <Text
                      style={[
                        styles.toggleSub,
                        { color: theme.textSecondary, fontFamily: Fonts.regular },
                      ]}>
                      Les messages programmés partent directement dans le groupe ou au contact à
                      l’heure prévue le jour J.
                    </Text>
                  </View>
                  <Switch
                    value={whatsapp?.envoiAutoActif ?? true}
                    onValueChange={toggleEnvoiAutoWhatsApp}
                    trackColor={{ true: theme.success, false: theme.border }}
                  />
                </View>

                <View style={styles.section}>
                  <Text
                    style={[
                      styles.sectionLabel,
                      { color: theme.textSecondary, fontFamily: Fonts.semibold },
                    ]}>
                    GROUPES WHATSAPP SYNCHRONISÉS ({MOCK_WHATSAPP_GROUPES.length})
                  </Text>
                  <View
                    style={[
                      styles.listCard,
                      { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                    ]}>
                    {MOCK_WHATSAPP_GROUPES.map((grp, idx) => (
                      <View
                        key={grp.id}
                        style={[
                          styles.groupRow,
                          idx > 0 && { borderTopWidth: 1, borderTopColor: theme.border },
                        ]}>
                        <View style={[styles.groupIcon, { backgroundColor: theme.surfaceMuted }]}>
                          <AppIcon name="users" size={14} color={theme.success} />
                        </View>
                        <View style={{ flex: 1, minWidth: 0 }}>
                          <Text
                            numberOfLines={1}
                            style={[
                              styles.groupName,
                              { color: theme.text, fontFamily: Fonts.semibold },
                            ]}>
                            {grp.nom}
                          </Text>
                          <Text
                            numberOfLines={1}
                            style={[
                              styles.groupDetail,
                              { color: theme.textSecondary, fontFamily: Fonts.regular },
                            ]}>
                            {grp.detail}
                          </Text>
                        </View>
                        <Text
                          style={[
                            styles.readyTag,
                            { color: theme.success, fontFamily: Fonts.semibold },
                          ]}>
                          Prêt
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              </>
            ) : (
              <>
                <View
                  style={[
                    styles.infoBanner,
                    { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                  ]}>
                  <Text
                    style={[styles.infoTitle, { color: theme.text, fontFamily: Fonts.semibold }]}>
                    Reliez votre compte WhatsApp
                  </Text>
                  <Text
                    style={[
                      styles.infoText,
                      { color: theme.textSecondary, fontFamily: Fonts.regular },
                    ]}>
                    Une fois relié, vos souhaits programmés s’envoient directement dans vos groupes
                    WhatsApp ou en message privé le jour J sans action manuelle.
                  </Text>
                </View>

                <View
                  style={[
                    styles.segmented,
                    { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
                  ]}>
                  <Pressable
                    onPress={() => setModeAppairage('code')}
                    style={[
                      styles.segBtn,
                      modeAppairage === 'code' && {
                        backgroundColor: theme.backgroundElement,
                        borderColor: theme.border,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.segText,
                        {
                          color: modeAppairage === 'code' ? theme.text : theme.textSecondary,
                          fontFamily: modeAppairage === 'code' ? Fonts.semibold : Fonts.medium,
                        },
                      ]}>
                      Code à 8 chiffres
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setModeAppairage('qr')}
                    style={[
                      styles.segBtn,
                      modeAppairage === 'qr' && {
                        backgroundColor: theme.backgroundElement,
                        borderColor: theme.border,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.segText,
                        {
                          color: modeAppairage === 'qr' ? theme.text : theme.textSecondary,
                          fontFamily: modeAppairage === 'qr' ? Fonts.semibold : Fonts.medium,
                        },
                      ]}>
                      QR Code
                    </Text>
                  </Pressable>
                </View>

                {modeAppairage === 'code' ? (
                  <View style={styles.section}>
                    <Text
                      style={[
                        styles.fieldLabel,
                        { color: theme.text, fontFamily: Fonts.semibold },
                      ]}>
                      Votre numéro WhatsApp
                    </Text>
                    <TextInput
                      value={numero}
                      onChangeText={setNumero}
                      placeholder="+33 6 12 48 90 34"
                      placeholderTextColor={theme.textSecondary}
                      keyboardType="phone-pad"
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.backgroundElement,
                          borderColor: theme.border,
                          color: theme.text,
                          fontFamily: Fonts.medium,
                        },
                      ]}
                    />

                    <View
                      style={[
                        styles.codeCard,
                        {
                          backgroundColor: theme.backgroundElement,
                          borderColor: theme.border,
                        },
                      ]}>
                      <Text
                        style={[
                          styles.codeCaption,
                          { color: theme.textSecondary, fontFamily: Fonts.semibold },
                        ]}>
                        CODE D’APPAIRAGE WHATSAPP
                      </Text>
                      <Text
                        style={[
                          styles.codeValue,
                          { color: theme.text, fontFamily: Fonts.extraBold },
                        ]}>
                        {pairingCode}
                      </Text>
                      <Pressable onPress={regenererCode} hitSlop={6}>
                        <Text
                          style={[
                            styles.refreshLink,
                            { color: theme.primary, fontFamily: Fonts.semibold },
                          ]}>
                          Générer un nouveau code
                        </Text>
                      </Pressable>
                    </View>

                    <View
                      style={[
                        styles.stepsBox,
                        { backgroundColor: theme.surfaceMuted, borderColor: theme.border },
                      ]}>
                      <Text
                        style={[
                          styles.stepLine,
                          { color: theme.textSecondary, fontFamily: Fonts.regular },
                        ]}>
                        1. Ouvrez WhatsApp sur votre téléphone
                      </Text>
                      <Text
                        style={[
                          styles.stepLine,
                          { color: theme.textSecondary, fontFamily: Fonts.regular },
                        ]}>
                        2. Allez dans Appareils connectés › Connecter un appareil
                      </Text>
                      <Text
                        style={[
                          styles.stepLine,
                          { color: theme.textSecondary, fontFamily: Fonts.regular },
                        ]}>
                        3. Choisissez « Connecter avec le numéro » et saisissez le code
                      </Text>
                    </View>
                  </View>
                ) : (
                  <View
                    style={[
                      styles.qrCard,
                      { backgroundColor: theme.backgroundElement, borderColor: theme.border },
                    ]}>
                    <View
                      style={[
                        styles.qrFrame,
                        { backgroundColor: '#FFFFFF', borderColor: theme.border },
                      ]}>
                      <QrCodeVisuel color="#18181D" />
                    </View>
                    <Text
                      style={[
                        styles.qrHint,
                        { color: theme.textSecondary, fontFamily: Fonts.regular },
                      ]}>
                      Scannez ce QR Code depuis WhatsApp › Appareils connectés pour activer
                      l’envoi direct.
                    </Text>
                  </View>
                )}
              </>
            )}
          </ScrollView>

          <View
            style={[
              styles.footer,
              { backgroundColor: theme.background, borderTopColor: theme.border },
            ]}>
            {connecte && !edition ? (
              <View style={styles.footerRow}>
                <BoutonPrincipal
                  label="Changer de numéro"
                  variant="secondary"
                  size="sm"
                  style={{ flex: 1 }}
                  onPress={() => setEdition(true)}
                />
                <BoutonPrincipal
                  label="Déconnecter"
                  variant="danger"
                  size="sm"
                  onPress={handleDisconnect}
                />
              </View>
            ) : (
              <BoutonPrincipal
                label={connexionEnCours ? 'Connexion en cours' : 'Confirmer la connexion WhatsApp'}
                iconNode={<AppIcon name="check" size={15} color="#FFFFFF" />}
                variant="success"
                onPress={handleConnect}
                disabled={connexionEnCours}
              />
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 15, 20, 0.45)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  sheet: {
    width: '100%',
    maxWidth: MaxContentWidth,
    maxHeight: '90%',
    height: '82%',
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: Spacing.three,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  headerIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 16.5, letterSpacing: -0.3 },
  sub: { fontSize: 12.5, marginTop: 1 },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
    minHeight: 0,
  },
  scrollContent: {
    padding: Spacing.three,
    gap: 14,
    paddingBottom: 24,
  },
  connectedCard: {
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: 14,
    gap: 8,
  },
  connectedTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkDot: {
    width: 26,
    height: 26,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  connectedTitle: { fontSize: 12.5 },
  connectedMeta: { fontSize: 15, fontVariant: ['tabular-nums'] },
  connectedSub: { fontSize: 12.5, lineHeight: 18 },
  toggleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  toggleTitle: { fontSize: 14 },
  toggleSub: { fontSize: 12.5, lineHeight: 18 },
  section: { gap: 8 },
  sectionLabel: { fontSize: 11, letterSpacing: 0.7 },
  listCard: {
    borderRadius: Radius.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  groupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  groupIcon: {
    width: 32,
    height: 32,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupName: { fontSize: 13.5 },
  groupDetail: { fontSize: 12 },
  readyTag: { fontSize: 11.5 },
  infoBanner: {
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: 13,
    gap: 4,
  },
  infoTitle: { fontSize: 14.5 },
  infoText: { fontSize: 13, lineHeight: 19 },
  segmented: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: Radius.md,
    borderWidth: 1,
    gap: 4,
  },
  segBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  segText: { fontSize: 13 },
  fieldLabel: { fontSize: 13.5 },
  input: {
    minHeight: 44,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    fontSize: 14.5,
  },
  codeCard: {
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: 16,
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  codeCaption: { fontSize: 11, letterSpacing: 0.8 },
  codeValue: { fontSize: 26, letterSpacing: 2, fontVariant: ['tabular-nums'] },
  refreshLink: { fontSize: 12.5, marginTop: 2 },
  stepsBox: {
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: 12,
    gap: 5,
  },
  stepLine: { fontSize: 12.5, lineHeight: 18 },
  qrCard: {
    borderRadius: Radius.md,
    borderWidth: 1,
    padding: 18,
    alignItems: 'center',
    gap: 12,
  },
  qrFrame: {
    padding: 12,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  qrHint: { fontSize: 12.5, lineHeight: 18, textAlign: 'center' },
  footer: {
    paddingHorizontal: Spacing.three,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  footerRow: {
    flexDirection: 'row',
    gap: 8,
  },
});

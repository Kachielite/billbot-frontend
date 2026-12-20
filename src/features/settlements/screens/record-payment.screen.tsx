import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React from 'react';
import { StaticScreenProps, useNavigation } from '@react-navigation/native';
import CustomFormSheet from '@/core/common/components/layout/custom-formsheet';
import { TextStyles } from '@/core/common/constants/fonts';
import { Radius, Spacing } from '@/core/common/constants/theme';
import useThemeColors from '@/core/common/hooks/use-theme-colors';
import { Ionicons } from '@expo/vector-icons';
import { type Asset, launchImageLibrary } from 'react-native-image-picker';
import CustomDropdown, { DropdownOption } from '@/core/common/components/form/custom-dropdown';
import CustomTextInput from '@/core/common/components/form/custom-text-input';
import CustomTextAreaInput from '@/core/common/components/form/custom-text-area-input';
import CustomButton from '@/core/common/components/form/custom-button';
import useSubmitSettlement from '@/features/settlements/hooks/use-submit-settlement';
import usePoolBalances from '@/features/balances/hooks/use-pool-balances';
import usePoolSettlements from '@/features/settlements/hooks/use-pool-settlements';
import { stillToPay } from '@/features/settlements/still-to-pay';
import useTabPeople from '@/features/pools/hooks/use-tab-people';
import useProfile from '@/features/user/hooks/use-profile';
import InfoBox from '@/core/common/components/info-box';

type Props = StaticScreenProps<{ poolId: string; toUserId?: string; amount?: number }>;

export default function RecordPaymentScreen({ route }: Props) {
  const { poolId, toUserId: prefillToUserId, amount: prefillAmount } = route.params;
  const navigation = useNavigation();
  const colors = useThemeColors();
  const { profile } = useProfile();

  const { people } = useTabPeople(poolId);

  const { form, isSubmitting, submitSettlement } = useSubmitSettlement(poolId);
  const { balances, isLoading: isLoadingBalances } = usePoolBalances(poolId);
  const { settlements, isLoading: isLoadingSettlements } = usePoolSettlements(poolId);
  const isLoadingDebts = isLoadingBalances || isLoadingSettlements;
  const [proof, setProof] = React.useState<Asset | null>(null);

  const otherMembers: DropdownOption<string>[] = people
    .filter((m) => m.userId !== profile?.id)
    .map((m) => ({ label: m.name, value: m.userId }));

  React.useEffect(() => {
    // Opened from a specific debt, or else suggest the first one still to pay
    const debt = prefillToUserId
      ? { toUserId: prefillToUserId, amount: prefillAmount }
      : isLoadingDebts
        ? null
        : balances
            .filter((b) => b.from.id === profile?.id)
            .map((b) => ({ toUserId: b.to.id, amount: stillToPay(b, settlements) }))
            .find((d) => d.amount > 0);
    if (!debt || form.formState.isDirty) return;
    form.reset({ toUserId: debt.toUserId, amount: debt.amount });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only refill when the debts load
  }, [prefillToUserId, prefillAmount, isLoadingDebts, profile?.id]);

  async function pickProof() {
    try {
      const res = await launchImageLibrary({ mediaType: 'photo', selectionLimit: 1 });
      if (res.assets && res.assets.length > 0) {
        setProof(res.assets[0]);
      }
    } catch {
      // ignore
    }
  }

  const handleSubmit = form.handleSubmit(async (data) => {
    await submitSettlement({ data, proof: proof ?? undefined });
    if (navigation.canGoBack()) navigation.goBack();
  });

  return (
    <CustomFormSheet>
      <View style={styles.container}>
        {/* ── Header ── */}
        <View style={styles.header}>
          <Text
            style={[
              TextStyles.headingSmall,
              { color: colors.text.primary, textTransform: 'uppercase' },
            ]}
          >
            NEW SETTLEMENT
          </Text>
          <TouchableOpacity
            style={[styles.closeBtn, { backgroundColor: colors.surface }]}
            onPress={() => navigation.canGoBack() && navigation.goBack()}
          >
            <Ionicons name="close" size={20} color={colors.text.primary} />
          </TouchableOpacity>
        </View>

        <InfoBox
          title="Record a Settle"
          description="Once a settlement is recorded, the receiver will be notified to either approve or dispute the settlement. If approved, the settlement will be marked as completed. If disputed, both parties will be notified and can communicate to resolve the issue."
        />

        {/* ── Form fields ── */}
        <CustomDropdown
          id="toUserId"
          formController={form}
          label="PAID TO"
          placeholder="Select member"
          required
          options={otherMembers}
        />

        <CustomTextInput
          id="amount"
          formController={form}
          label="AMOUNT"
          placeholder="0.00"
          required
          type="number"
        />

        <CustomTextAreaInput
          id="note"
          formController={form}
          label="NOTE"
          placeholder="Add a note (optional)"
          numberOfLines={3}
          maxLength={500}
        />

        {/* ── Proof picker ── */}
        <View style={styles.proofSection}>
          <Text style={[TextStyles.label, { color: colors.text.primary }]}>
            PROOF OF PAYMENT{' '}
            <Text style={[TextStyles.label, { color: colors.text.disabled }]}>(optional)</Text>
          </Text>
          <TouchableOpacity
            onPress={pickProof}
            activeOpacity={0.8}
            style={[
              styles.proofPicker,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border.default,
                borderWidth: 1,
                borderRadius: Radius.md,
              },
            ]}
          >
            {proof?.uri ? (
              <Image source={{ uri: proof.uri }} style={styles.proofPreview} resizeMode="cover" />
            ) : (
              <View style={styles.proofPlaceholder}>
                <Ionicons name="image-outline" size={28} color={colors.text.disabled} />
                <Text style={[TextStyles.label, { color: colors.text.disabled }]}>
                  Tap to attach proof
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <CustomButton
          label="Submit Settlement"
          onPress={handleSubmit}
          loading={isSubmitting}
          disabled={isSubmitting}
        />
      </View>
    </CustomFormSheet>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
    width: '100%',
    gap: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  proofSection: {
    gap: Spacing.sm,
  },
  proofPicker: {
    height: 140,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  proofPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
  },
  proofPreview: {
    width: '100%',
    height: '100%',
  },
});

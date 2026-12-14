
import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from 'react-native';
import Purchases from 'react-native-purchases';

type Screen = 'home' | 'role' | 'stage' | 'plan' | 'pro';

const roles = ['Founder / Business Owner', 'Developer', 'Product Manager', 'Other'];

const stages = [
  'Exploring RevenueCat',
  'Building an app',
  'Preparing monetisation',
  'Implementing RevenueCat',
  'Already using RevenueCat',
  'Optimising or scaling',
];

const guidance: Record<string, string[]> = {
  'Exploring RevenueCat': [
    'Understand what RevenueCat does.',
    'Explore how apps use subscriptions and in-app purchases.',
    'Learn the basics of projects, apps, products and entitlements.',
  ],
  'Building an app': [
    'Identify your app platform and development framework.',
    'Understand where RevenueCat fits into your app architecture.',
    'Explore the integration options for your technology.',
  ],
  'Preparing monetisation': [
    'Define your subscription strategy.',
    'Create products and entitlements.',
    'Organise your products into an offering.',
  ],
  'Implementing RevenueCat': [
    'Choose the appropriate SDK.',
    'Configure your app and RevenueCat project.',
    'Test purchases before launching.',
  ],
  'Already using RevenueCat': [
    'Review your current project configuration.',
    'Understand customer information and entitlements.',
    'Explore analytics and customer management.',
  ],
  'Optimising or scaling': [
    'Review subscription performance.',
    'Explore experiments and paywall optimisation.',
    'Identify opportunities to improve conversion and retention.',
  ],
};

export default function HomeScreen() {
  const [screen, setScreen] = useState<Screen>('home');
  const [role, setRole] = useState('');
  const [stage, setStage] = useState('');

  const [packages, setPackages] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [purchaseMessage, setPurchaseMessage] = useState('');
  const [activeEntitlements, setActiveEntitlements] = useState<string[]>([]);

  const loadOfferings = async () => {
    setLoading(true);
    setPurchaseMessage('');

    try {
      const offerings = await Purchases.getOfferings();
      const currentOffering =
        offerings.current ?? Object.values(offerings.all)[0] as any;

      if (currentOffering) {
        setPackages(currentOffering.availablePackages);
        setPurchaseMessage(
          currentOffering.availablePackages.length
            ? 'Your available plans are ready.'
            : 'The offering was found, but it has no packages yet.'
        );
      } else {
        setPackages([]);
        setPurchaseMessage(
          'No offering found. Check that your RevenueCat project has a current offering with packages.'
        );
      }

      const customerInfo = await Purchases.getCustomerInfo();
      setActiveEntitlements(
        Object.keys(customerInfo.entitlements.active)
      );
    } catch (error: any) {
      setPurchaseMessage(
        error?.message ?? 'Could not load RevenueCat data.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (screen === 'pro') {
      loadOfferings();
    }
  }, [screen]);

  const buyPackage = async (pkg: any) => {
    setLoading(true);
    setPurchaseMessage('');

    try {
      const result = await Purchases.purchasePackage(pkg);
      const active = Object.keys(result.customerInfo.entitlements.active);
      setActiveEntitlements(active);

      setPurchaseMessage(
        active.length
          ? `Success! Active Pro access: ${active.join(', ')}`
          : 'Purchase flow completed. No active entitlement was returned. Check your product and entitlement configuration.'
      );
    } catch (error: any) {
      if (error?.userCancelled) {
        setPurchaseMessage('Purchase cancelled.');
      } else {
        setPurchaseMessage(
          error?.message ?? 'The purchase could not be completed.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const restorePurchases = async () => {
    setLoading(true);
    setPurchaseMessage('');

    try {
      const customerInfo = await Purchases.restorePurchases();
      const active = Object.keys(customerInfo.entitlements.active);
      setActiveEntitlements(active);

      setPurchaseMessage(
        active.length
          ? `Restored access: ${active.join(', ')}`
          : 'No active purchases were found to restore.'
      );
    } catch (error: any) {
      setPurchaseMessage(
        error?.message ?? 'Restore could not be completed.'
      );
    } finally {
      setLoading(false);
    }
  };

  const back = () => {
    if (screen === 'pro') setScreen('home');
    else if (screen === 'plan') setScreen('stage');
    else if (screen === 'stage') setScreen('role');
    else setScreen('home');
  };

  const Option = ({
    label,
    selected,
    onPress,
  }: {
    label: string;
    selected: boolean;
    onPress: () => void;
  }) => (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.option, selected && styles.selected]}
    >
      <Text style={[styles.optionText, selected && styles.selectedText]}>
        {label}
      </Text>
      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.brand}>REVENUECAT NAVIGATOR</Text>

        {screen !== 'home' && (
          <TouchableOpacity onPress={back} style={styles.back}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
        )}

        {screen === 'home' && (
          <View style={styles.center}>
            <Text style={styles.eyebrow}>YOUR REVENUECAT JOURNEY</Text>
            <Text style={styles.title}>
              Your journey.{"\n"}Your pace.{"\n"}Your next step.
            </Text>
            <Text style={styles.subtitle}>
              A calmer way to explore RevenueCat and build your app business.
            </Text>
            <TouchableOpacity
              style={styles.primary}
              onPress={() => setScreen('role')}
            >
              <Text style={styles.primaryText}>Start exploring →</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.secondary}
              onPress={() => setScreen('pro')}
            >
              <Text style={styles.secondaryText}>Explore Navigator Pro →</Text>
            </TouchableOpacity>
            <Text style={styles.footer}>DREAM. BUILD. GROW.</Text>
          </View>
        )}

        {screen === 'role' && (
          <View>
            <Text style={styles.eyebrow}>STEP 1 OF 2</Text>
            <Text style={styles.heading}>What best describes you?</Text>
            <Text style={styles.subtitle}>
              We'll use this to guide your journey.
            </Text>
            {roles.map((item) => (
              <Option
                key={item}
                label={item}
                selected={role === item}
                onPress={() => setRole(item)}
              />
            ))}
            <TouchableOpacity
              style={[styles.primary, !role && styles.disabled]}
              disabled={!role}
              onPress={() => setScreen('stage')}
            >
              <Text style={styles.primaryText}>Continue →</Text>
            </TouchableOpacity>
          </View>
        )}

        {screen === 'stage' && (
          <View>
            <Text style={styles.eyebrow}>STEP 2 OF 2</Text>
            <Text style={styles.heading}>Where are you right now?</Text>
            <Text style={styles.subtitle}>
              Choose the stage that best describes your situation.
            </Text>
            {stages.map((item) => (
              <Option
                key={item}
                label={item}
                selected={stage === item}
                onPress={() => setStage(item)}
              />
            ))}
            <TouchableOpacity
              style={[styles.primary, !stage && styles.disabled]}
              disabled={!stage}
              onPress={() => setScreen('plan')}
            >
              <Text style={styles.primaryText}>Show my journey →</Text>
            </TouchableOpacity>
          </View>
        )}

        {screen === 'plan' && (
          <View>
            <Text style={styles.eyebrow}>YOUR PERSONALIZED STARTING POINT</Text>
            <Text style={styles.heading}>Let's get you moving.</Text>
            <View style={styles.summary}>
              <Text style={styles.summaryLabel}>YOUR ROLE</Text>
              <Text style={styles.summaryValue}>{role}</Text>
              <Text style={styles.summaryLabel}>YOUR STAGE</Text>
              <Text style={styles.summaryValue}>{stage}</Text>
            </View>
            <Text style={styles.sectionTitle}>Your recommended next steps</Text>
            {guidance[stage].map((item, index) => (
              <View key={item} style={styles.step}>
                <Text style={styles.number}>{index + 1}</Text>
                <Text style={styles.stepText}>{item}</Text>
              </View>
            ))}
            <TouchableOpacity
              style={styles.primary}
              onPress={() => setScreen('pro')}
            >
              <Text style={styles.primaryText}>Explore Navigator Pro →</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.secondary}
              onPress={() => setScreen('home')}
            >
              <Text style={styles.secondaryText}>Back to home</Text>
            </TouchableOpacity>
          </View>
        )}

        {screen === 'pro' && (
          <View>
            <Text style={styles.eyebrow}>REVENUECAT INTEGRATION DEMO</Text>
            <Text style={styles.heading}>Navigator Pro</Text>
            <Text style={styles.subtitle}>
              Explore subscription plans and see how RevenueCat manages
              purchases and customer entitlements.
            </Text>

            <View style={styles.summary}>
              <Text style={styles.summaryLabel}>YOUR ACCESS STATUS</Text>
              <Text style={styles.summaryValue}>
                {activeEntitlements.length
                  ? 'Pro access active'
                  : 'No active Pro entitlement'}
              </Text>
              {activeEntitlements.map((item) => (
                <Text key={item} style={styles.stepText}>{item}</Text>
              ))}
            </View>

            <Text style={styles.sectionTitle}>Available plans</Text>

            {loading && (
              <ActivityIndicator size="large" color="#263F38" />
            )}

            {!loading && packages.length === 0 && (
              <Text style={styles.info}>
                No plans are currently available. Check your RevenueCat
                offering and its attached packages.
              </Text>
            )}

            {packages.map((pkg) => (
              <View key={pkg.identifier} style={styles.package}>
                <Text style={styles.packageTitle}>
                  {pkg.product.title || pkg.identifier}
                </Text>
                <Text style={styles.packagePrice}>
                  {pkg.product.priceString}
                </Text>
                <TouchableOpacity
                  style={styles.primary}
                  disabled={loading}
                  onPress={() => buyPackage(pkg)}
                >
                  <Text style={styles.primaryText}>Try this plan →</Text>
                </TouchableOpacity>
              </View>
            ))}

            <TouchableOpacity
              style={styles.secondary}
              disabled={loading}
              onPress={loadOfferings}
            >
              <Text style={styles.secondaryText}>Refresh plans</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondary}
              disabled={loading}
              onPress={restorePurchases}
            >
              <Text style={styles.secondaryText}>Restore purchases</Text>
            </TouchableOpacity>

            {!!purchaseMessage && (
              <View style={styles.message}>
                <Text style={styles.messageText}>{purchaseMessage}</Text>
              </View>
            )}

            <Text style={styles.disclaimer}>
              Preview mode: purchases are simulated in Expo Go.
              No real payment is made.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F7F5F0' },
  container: { flexGrow: 1, padding: 28, paddingTop: 35 },
  brand: {
    color: '#77705F', fontSize: 11, letterSpacing: 2,
    fontWeight: '700', marginBottom: 45,
  },
  center: {
    flex: 1, justifyContent: 'center',
    alignItems: 'center', minHeight: 550,
  },
  eyebrow: {
    color: '#A17C54', fontSize: 11, letterSpacing: 2,
    fontWeight: '700', marginBottom: 18,
  },
  title: {
    color: '#252B29', fontSize: 39, lineHeight: 48,
    fontWeight: '700', textAlign: 'center',
  },
  heading: {
    color: '#252B29', fontSize: 30, lineHeight: 38,
    fontWeight: '700', marginBottom: 12,
  },
  subtitle: {
    color: '#77766F', fontSize: 15, lineHeight: 24,
    marginTop: 18, marginBottom: 30,
  },
  primary: {
    backgroundColor: '#263F38', padding: 18,
    borderRadius: 12, alignItems: 'center', marginTop: 15,
  },
  primaryText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  secondary: {
    backgroundColor: '#EDEFE8', padding: 16,
    borderRadius: 12, alignItems: 'center', marginTop: 12,
  },
  secondaryText: { color: '#263F38', fontSize: 14, fontWeight: '700' },
  disabled: { opacity: 0.4 },
  footer: {
    color: '#999487', fontSize: 11,
    letterSpacing: 2, marginTop: 65,
  },
  back: { marginBottom: 30 },
  backText: { color: '#53675E', fontSize: 14, fontWeight: '600' },
  option: {
    backgroundColor: '#FFFFFF', padding: 19, borderRadius: 12,
    marginBottom: 11, flexDirection: 'row',
    justifyContent: 'space-between', alignItems: 'center',
    borderWidth: 1, borderColor: '#EAE7DF',
  },
  selected: { borderColor: '#456B59', backgroundColor: '#EDF2EC' },
  optionText: { color: '#343A35', fontSize: 15, flex: 1 },
  selectedText: { color: '#263F38', fontWeight: '700' },
  arrow: { color: '#829084', fontSize: 22 },
  summary: {
    backgroundColor: '#EDEFE8', padding: 20,
    borderRadius: 14, marginTop: 12, marginBottom: 30,
  },
  summaryLabel: {
    color: '#8A887C', fontSize: 10,
    letterSpacing: 1.5, fontWeight: '700', marginBottom: 6,
  },
  summaryValue: {
    color: '#263F38', fontSize: 16,
    fontWeight: '600', marginBottom: 20,
  },
  sectionTitle: {
    color: '#252B29', fontSize: 19,
    fontWeight: '700', marginBottom: 18,
  },
  step: {
    flexDirection: 'row', alignItems: 'flex-start',
    backgroundColor: '#FFFFFF', padding: 17,
    borderRadius: 12, marginBottom: 12,
  },
  number: {
    color: '#A17C54', fontSize: 17,
    fontWeight: '700', marginRight: 14,
  },
  stepText: { color: '#454B45', fontSize: 14, lineHeight: 22, flex: 1 },
  info: {
    color: '#77766F', fontSize: 14, lineHeight: 22,
    backgroundColor: '#FFFFFF', padding: 17, borderRadius: 12,
  },
  package: {
    backgroundColor: '#FFFFFF', padding: 17,
    borderRadius: 12, marginBottom: 14,
    borderWidth: 1, borderColor: '#EAE7DF',
  },
  packageTitle: {
    color: '#263F38', fontSize: 16, fontWeight: '700',
  },
  packagePrice: {
    color: '#77766F', fontSize: 15, marginTop: 8,
  },
  message: {
    backgroundColor: '#EDEFE8', padding: 16,
    borderRadius: 12, marginTop: 18,
  },
  messageText: { color: '#263F38', fontSize: 14, lineHeight: 22 },
  disclaimer: {
    color: '#898579', fontSize: 12, lineHeight: 19,
    textAlign: 'center', marginTop: 24, marginBottom: 20,
  },
});

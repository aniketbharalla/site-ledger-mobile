import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Colors } from '../theme/colors';

import DashboardScreen from '../screens/DashboardScreen';
import SitesScreen from '../screens/SitesScreen';
import ExpensesScreen from '../screens/ExpensesScreen';
import PaymentsScreen from '../screens/PaymentsScreen';
import ReportsScreen from '../screens/ReportsScreen';

const Tab = createBottomTabNavigator();

type TabIconName = 'dashboard' | 'sites' | 'expenses' | 'payments' | 'reports';

function TabIcon({ name, focused }: { name: TabIconName; focused: boolean }) {
  const icons: Record<TabIconName, string> = {
    dashboard: '⊞',
    sites: '🏗',
    expenses: '🧾',
    payments: '💳',
    reports: '📊',
  };

  return (
    <View style={[iconStyles.wrapper, focused && iconStyles.wrapperActive]}>
      <Text style={[iconStyles.icon, focused && iconStyles.iconActive]}>
        {icons[name]}
      </Text>
    </View>
  );
}

const iconStyles = StyleSheet.create({
  wrapper: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  wrapperActive: {
    backgroundColor: 'rgba(1,181,236,0.15)',
  },
  icon: {
    fontSize: 20,
    opacity: 0.5,
  },
  iconActive: {
    opacity: 1,
  },
});

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarStyle: {
            backgroundColor: Colors.BG_CARD,
            borderTopColor: Colors.LINE_2,
            borderTopWidth: 1,
            height: 72,
            paddingBottom: 12,
            paddingTop: 8,
          },
          tabBarActiveTintColor: Colors.CYAN,
          tabBarInactiveTintColor: Colors.INK_3,
          tabBarLabelStyle: {
            fontSize: 11,
            fontWeight: '600',
          },
          tabBarIcon: ({ focused }) => (
            <TabIcon name={route.name.toLowerCase() as TabIconName} focused={focused} />
          ),
        })}
      >
        <Tab.Screen name="Dashboard" component={DashboardScreen} />
        <Tab.Screen name="Sites" component={SitesScreen} />
        <Tab.Screen name="Expenses" component={ExpensesScreen} />
        <Tab.Screen name="Payments" component={PaymentsScreen} />
        <Tab.Screen name="Reports" component={ReportsScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

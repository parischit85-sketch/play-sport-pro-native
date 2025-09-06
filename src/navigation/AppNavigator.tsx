import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { useNativeTheme } from '../theme/theme';

// Screens
import HomeScreen from '../screens/HomeScreen';
import MatchesScreen from '../screens/MatchesScreen';
import BookingsScreen from '../screens/BookingsScreen';
import RankingScreen from '../screens/RankingScreen';
import ProfileScreen from '../screens/ProfileScreen';
import CreateMatchScreen from '../screens/CreateMatchScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Stack Navigator per le partite
function MatchesStack() {
  const theme = useNativeTheme();
  
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.colors.tabBackground,
        },
        headerTintColor: theme.colors.text,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}>
      <Stack.Screen 
        name="MatchesList" 
        component={MatchesScreen} 
        options={{ title: 'Partite' }}
      />
      <Stack.Screen 
        name="CreateMatch" 
        component={CreateMatchScreen} 
        options={{ title: 'Crea Partita' }}
      />
    </Stack.Navigator>
  );
}

// Main Tab Navigator
export default function AppNavigator() {
  const theme = useNativeTheme();

  return (
    <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            let iconName: string;

            if (route.name === 'Home') {
              iconName = focused ? 'home' : 'home-outline';
            } else if (route.name === 'Matches') {
              iconName = focused ? 'tennis' : 'tennis-ball';
            } else if (route.name === 'Bookings') {
              iconName = focused ? 'calendar' : 'calendar-outline';
            } else if (route.name === 'Ranking') {
              iconName = focused ? 'trophy' : 'trophy-outline';
            } else if (route.name === 'Profile') {
              iconName = focused ? 'account' : 'account-outline';
            } else {
              iconName = 'circle';
            }

            return <Icon name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: theme.colors.tabActive,
          tabBarInactiveTintColor: theme.colors.tabInactive,
          tabBarStyle: {
            backgroundColor: theme.colors.tabBackground,
            borderTopColor: theme.colors.cardBorder,
            borderTopWidth: 1,
            height: 60,
            paddingBottom: 8,
            paddingTop: 8,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '600',
          },
          headerStyle: {
            backgroundColor: theme.colors.tabBackground,
            shadowColor: 'transparent',
            elevation: 0,
          },
          headerTintColor: theme.colors.text,
          headerTitleStyle: {
            fontWeight: 'bold',
            fontSize: 20,
          },
        })}
      >
        <Tab.Screen 
          name="Home" 
          component={HomeScreen}
          options={{
            title: 'Home',
            headerTitle: '🏆 Marsica Padel League',
          }}
        />
        <Tab.Screen 
          name="Matches" 
          component={MatchesStack}
          options={{
            title: 'Partite',
            headerShown: false,
          }}
        />
        <Tab.Screen 
          name="Bookings" 
          component={BookingsScreen}
          options={{
            title: 'Prenotazioni',
            headerTitle: '📅 Prenota Campo',
          }}
        />
        <Tab.Screen 
          name="Ranking" 
          component={RankingScreen}
          options={{
            title: 'Classifica',
            headerTitle: '🏆 Classifica RPA',
          }}
        />
        <Tab.Screen 
          name="Profile" 
          component={ProfileScreen}
          options={{
            title: 'Profilo',
            headerTitle: '👤 Il Mio Profilo',
          }}
        />
      </Tab.Navigator>
  );
}

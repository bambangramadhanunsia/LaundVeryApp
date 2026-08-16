import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import CustomerNavigator from '../screens/customer/CustomerNavigator';
import DashboardScreen from '../screens/admin/DashboardScreen';
import OrdersScreen from '../screens/employee/OrdersScreen';
import TasksScreen from '../screens/courier/TasksScreen';

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  const { profile } = useAuth();

  if (!profile) {
    return null;
  }

  switch (profile.role) {
    case 'CUSTOMER':
      return <CustomerNavigator />;

    case 'ADMIN':
      return (
        <Stack.Navigator>
          <Stack.Screen
            name="AdminDashboard"
            component={DashboardScreen}
            options={{
              headerShown: false,
            }}
          />
        </Stack.Navigator>
      );

    case 'EMPLOYEE':
      return (
        <Stack.Navigator>
          <Stack.Screen
            name="EmployeeLaundry"
            component={OrdersScreen}
            options={{
              headerShown: false,
            }}
          />
        </Stack.Navigator>
      );

    case 'COURIER':
      return (
        <Stack.Navigator>
          <Stack.Screen
            name="CourierTasks"
            component={TasksScreen}
            options={{
              headerShown: false,
            }}
          />
        </Stack.Navigator>
      );

    default:
      return null;
  }
};

export default AppNavigator;

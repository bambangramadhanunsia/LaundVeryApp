import { MaterialDesignIcons } from '@react-native-vector-icons/material-design-icons';

type AppIconProps = {
  name: string;
  size?: number;
  color?: string;
};

const AppIcon = ({ name, size = 22, color }: AppIconProps) => {
  return <MaterialDesignIcons name={name} size={size} color={color} />;
};

export default AppIcon;

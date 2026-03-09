import { User, Target, Zap, Shield } from 'lucide-react';
import type { PlayerRole } from '../../backend';

interface RoleIconProps {
  role: PlayerRole;
  className?: string;
}

export default function RoleIcon({ role, className = 'h-5 w-5' }: RoleIconProps) {
  const getRoleIcon = () => {
    switch (role) {
      case 'batsman':
        return <Target className={`${className} text-blue-500`} />;
      case 'bowler':
        return <Zap className={`${className} text-red-500`} />;
      case 'allrounder':
        return <User className={`${className} text-green-500`} />;
      case 'wicketkeeper':
        return <Shield className={`${className} text-purple-500`} />;
      default:
        return <User className={className} />;
    }
  };

  return <div className="shrink-0">{getRoleIcon()}</div>;
}

import React from 'react';

interface LogoProps {
  variant?: 'full' | 'icon' | 'white';
  width?: number;
  height?: number;
  className?: string;
}

/**
 * AmeriLend Logo Component
 * 
 * @param variant - 'full' (default), 'icon' (square), or 'white' (for dark backgrounds)
 * @param width - Custom width (optional)
 * @param height - Custom height (optional)
 * @param className - Additional CSS classes
 */
const Logo: React.FC<LogoProps> = ({ 
  variant = 'full', 
  width, 
  height, 
  className = '' 
}) => {
  const getLogoSrc = () => {
    switch (variant) {
      case 'icon':
        return '/logo-icon.svg';
      case 'white':
        return '/logo-white.svg';
      case 'full':
      default:
        return '/logo.svg';
    }
  };

  const getDefaultDimensions = () => {
    if (variant === 'icon') {
      return { width: 60, height: 60 };
    }
    return { width: 240, height: 60 };
  };

  const dimensions = {
    width: width || getDefaultDimensions().width,
    height: height || getDefaultDimensions().height,
  };

  return (
    <img
      src={getLogoSrc()}
      alt="AmeriLend"
      width={dimensions.width}
      height={dimensions.height}
      className={className}
      style={{ display: 'block' }}
    />
  );
};

export default Logo;

// Export common size variations
export const LogoFull = (props: Omit<LogoProps, 'variant'>) => (
  <Logo variant="full" {...props} />
);

export const LogoIcon = (props: Omit<LogoProps, 'variant'>) => (
  <Logo variant="icon" {...props} />
);

export const LogoWhite = (props: Omit<LogoProps, 'variant'>) => (
  <Logo variant="white" {...props} />
);

// Common size presets
export const LogoSmall = () => <Logo width={120} height={30} />;
export const LogoMedium = () => <Logo width={180} height={45} />;
export const LogoLarge = () => <Logo width={240} height={60} />;
export const LogoIconSmall = () => <Logo variant="icon" width={32} height={32} />;
export const LogoIconMedium = () => <Logo variant="icon" width={48} height={48} />;
export const LogoIconLarge = () => <Logo variant="icon" width={60} height={60} />;

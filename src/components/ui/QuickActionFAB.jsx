import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Icon from '../AppIcon';
import Button from './Button';

const QuickActionFAB = ({ className = '' }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();

  // Context-aware actions based on current screen
  const getContextualActions = () => {
    const currentPath = location?.pathname;
    
    const baseActions = [
      {
        id: 'scan',
        label: 'Scan QR',
        icon: 'QrCode',
        path: '/qr-code-scanner',
        color: 'bg-primary',
        description: 'Scan ticket QR code'
      },
      {
        id: 'nearest',
        label: 'Find Stops',
        icon: 'Navigation',
        path: '/nearest-bus-stops',
        color: 'bg-accent',
        description: 'Locate nearby stops'
      },
      {
        id: 'track',
        label: 'Track Bus',
        icon: 'MapPin',
        path: '/live-bus-tracking',
        color: 'bg-success',
        description: 'Live bus tracking'
      }
    ];

    // Filter out current page action
    return baseActions?.filter(action => action?.path !== currentPath);
  };

  const actions = getContextualActions();
  const primaryAction = actions?.[0]; // Most relevant action

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      // Hide FAB when scrolling down, show when scrolling up
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setIsVisible(false);
        setIsExpanded(false);
      } else if (currentScrollY < lastScrollY) {
        setIsVisible(true);
      }
      
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  const handlePrimaryAction = () => {
    if (primaryAction) {
      navigate(primaryAction?.path);
    }
  };

  const handleSecondaryAction = (action) => {
    navigate(action?.path);
    setIsExpanded(false);
  };

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  if (!isVisible || actions?.length === 0) {
    return null;
  }

  return (
    <div className={`fixed bottom-20 right-4 z-200 lg:bottom-6 ${className}`}>
      {/* Secondary Actions */}
      {isExpanded && (
        <div className="flex flex-col space-y-3 mb-3 animate-slide-in-from-bottom">
          {actions?.slice(1)?.reverse()?.map((action, index) => (
            <div key={action?.id} className="flex items-center space-x-3">
              {/* Action Label */}
              <div className="hidden sm:block bg-popover border border-border rounded-md px-3 py-2 shadow-elevation-2">
                <div className="text-sm font-medium text-popover-foreground whitespace-nowrap">
                  {action?.label}
                </div>
                <div className="text-xs text-muted-foreground">
                  {action?.description}
                </div>
              </div>
              
              {/* Action Button */}
              <button
                onClick={() => handleSecondaryAction(action)}
                className={`
                  flex items-center justify-center w-12 h-12 rounded-full shadow-elevation-2
                  ${action?.color} text-white hover:scale-105 transition-smooth
                  focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2
                `}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <Icon name={action?.icon} size={20} />
              </button>
            </div>
          ))}
        </div>
      )}
      {/* Primary FAB */}
      <div className="relative">
        {/* Main Action Button */}
        <button
          onClick={handlePrimaryAction}
          onContextMenu={(e) => {
            e?.preventDefault();
            toggleExpanded();
          }}
          className={`
            flex items-center justify-center w-14 h-14 rounded-full shadow-elevation-3
            ${primaryAction?.color || 'bg-primary'} text-white
            hover:scale-105 active:scale-95 transition-smooth
            focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2
          `}
        >
          <Icon name={primaryAction?.icon || 'Plus'} size={24} />
        </button>

        {/* Expand Toggle (only show if multiple actions) */}
        {actions?.length > 1 && (
          <button
            onClick={toggleExpanded}
            className={`
              absolute -top-1 -right-1 flex items-center justify-center w-6 h-6 
              bg-card border border-border rounded-full shadow-elevation-1
              hover:scale-110 transition-smooth
              focus:outline-none focus:ring-1 focus:ring-ring
            `}
          >
            <Icon 
              name={isExpanded ? 'X' : 'MoreHorizontal'} 
              size={12} 
              className={`text-foreground transition-transform ${
                isExpanded ? 'rotate-90' : ''
              }`}
            />
          </button>
        )}

        {/* Action Count Badge */}
        {actions?.length > 1 && !isExpanded && (
          <div className="absolute -top-2 -left-2 flex items-center justify-center w-5 h-5 bg-accent text-accent-foreground rounded-full text-xs font-bold">
            {actions?.length}
          </div>
        )}
      </div>
      {/* Backdrop for mobile */}
      {isExpanded && (
        <div 
          className="fixed inset-0 bg-black/20 -z-10 lg:hidden"
          onClick={() => setIsExpanded(false)}
        />
      )}
    </div>
  );
};

export default QuickActionFAB;
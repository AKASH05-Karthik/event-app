import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Automatically removes expired events
 * An event is considered expired if its date has passed
 */
export const cleanupExpiredEvents = async () => {
  try {
    console.log('🧹 Starting automatic event cleanup...');
    
    const eventsData = await AsyncStorage.getItem('events');
    if (!eventsData) {
      console.log('No events found to cleanup');
      return { removed: 0, remaining: 0 };
    }

    const events = JSON.parse(eventsData);
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Set to start of day for accurate comparison

    // Filter out expired events
    const activeEvents = events.filter(event => {
      const eventDate = new Date(event.date);
      eventDate.setHours(0, 0, 0, 0);
      
      // Keep event if date is today or in the future
      return eventDate >= today;
    });

    const removedCount = events.length - activeEvents.length;

    if (removedCount > 0) {
      // Save updated events list
      await AsyncStorage.setItem('events', JSON.stringify(activeEvents));
      console.log(`✅ Removed ${removedCount} expired event(s)`);
      console.log(`📊 ${activeEvents.length} active event(s) remaining`);
      
      // Log removed events for reference
      const removedEvents = events.filter(event => {
        const eventDate = new Date(event.date);
        eventDate.setHours(0, 0, 0, 0);
        return eventDate < today;
      });
      
      removedEvents.forEach(event => {
        console.log(`🗑️ Removed expired event: "${event.title}" (Date: ${event.date})`);
      });
    } else {
      console.log('✅ No expired events found');
    }

    return {
      removed: removedCount,
      remaining: activeEvents.length,
      removedEvents: events.filter(event => {
        const eventDate = new Date(event.date);
        eventDate.setHours(0, 0, 0, 0);
        return eventDate < today;
      })
    };
  } catch (error) {
    console.error('❌ Error during event cleanup:', error);
    return { removed: 0, remaining: 0, error };
  }
};

/**
 * Check if an event is expired
 */
export const isEventExpired = (eventDate) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const eventDateObj = new Date(eventDate);
  eventDateObj.setHours(0, 0, 0, 0);
  
  return eventDateObj < today;
};

/**
 * Get days until event
 */
export const getDaysUntilEvent = (eventDate) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const eventDateObj = new Date(eventDate);
  eventDateObj.setHours(0, 0, 0, 0);
  
  const diffTime = eventDateObj - today;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
};

/**
 * Schedule automatic cleanup (runs every time app starts)
 */
export const initializeEventCleanup = async () => {
  console.log('🚀 Initializing automatic event cleanup system...');
  
  // Run cleanup immediately
  const result = await cleanupExpiredEvents();
  
  // Set up periodic cleanup (every hour when app is active)
  if (typeof setInterval !== 'undefined') {
    setInterval(async () => {
      console.log('⏰ Running scheduled event cleanup...');
      await cleanupExpiredEvents();
    }, 60 * 60 * 1000); // Run every hour
  }
  
  return result;
};

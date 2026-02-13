import { differenceInHours } from 'date-fns';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import Config from '../constants/config';
import { getLastOpened, updateLastOpened } from './storage';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true
  }),
});

export class NotificationService {
  // Initialize notifications
  static async initialize() {
    await this.requestPermissions();
    await this.setupBackgroundNotifications();
  }

  // Request notification permissions
  static async requestPermissions(): Promise<boolean> {
    try {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        return false;
      }

      // Android-specific channel setup
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'Default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#0284c7',
        });
      }

      return true;
    } catch (error) {
      console.error('Error requesting notification permissions:', error);
      return false;
    }
  }

  // Show bookmark milestone notification
  static async showBookmarkNotification(bookmarkCount: number) {
    try {
      if (bookmarkCount >= Config.BOOKMARK_NOTIFICATION_THRESHOLD) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: '🎉 Great Progress!',
            body: `You've bookmarked ${bookmarkCount} courses! Keep learning!`,
            sound: true,
            priority: Notifications.AndroidNotificationPriority.HIGH,
          },
          trigger: null, // Show immediately
        });
      }
    } catch (error) {
      console.error('Error showing bookmark notification:', error);
    }
  }

  // Schedule 24-hour reminder notification
  static async schedule24HourReminder() {
    try {
      // Cancel existing reminders
      await Notifications.cancelAllScheduledNotificationsAsync();

      // Schedule new reminder
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '📚 Keep Learning!',
          body: "Don't forget to continue your learning journey today!",
          sound: true,
          priority: Notifications.AndroidNotificationPriority.DEFAULT,
        },
        trigger: {
          seconds: 60 * 60 * 24,
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL
        },
      });
    } catch (error) {
      console.error('Error scheduling 24-hour reminder:', error);
    }
  }

  // Check if user needs a reminder (hasn't opened app in 24 hours)
  static async checkAndSendReminder() {
    try {
      const lastOpened = await getLastOpened();

      if (lastOpened) {
        const hoursSinceLastOpen = differenceInHours(new Date(), lastOpened);

        if (hoursSinceLastOpen >= Config.NOTIFICATION_REMINDER_HOURS) {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: '👋 We Miss You!',
              body: 'Come back and continue your learning journey!',
              sound: true,
            },
            trigger: null,
          });
        }
      }

      // Update last opened time
      await updateLastOpened();
    } catch (error) {
      console.error('Error checking reminder:', error);
    }
  }

  // Setup background notifications
  static async setupBackgroundNotifications() {
    try {
      // Listen for notification responses
      Notifications.addNotificationResponseReceivedListener((response) => {
        console.log('Notification tapped:', response);
        // Handle notification tap (e.g., navigate to specific screen)
      });

      // Check for reminder on app open
      await this.checkAndSendReminder();

      // Schedule 24-hour reminder
      await this.schedule24HourReminder();
    } catch (error) {
      console.error('Error setting up background notifications:', error);
    }
  }

  // Cancel all notifications
  static async cancelAllNotifications() {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Error canceling notifications:', error);
    }
  }
}
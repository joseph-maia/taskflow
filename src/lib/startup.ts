// This file contains startup logic for the application
import { recurringTasksService } from "@/lib/recurring-tasks-service";

let isInitialized = false;

export function initializeServices() {
  if (isInitialized) {
    return;
  }

  console.log('Initializing TaskFlow services...');

  try {
    // Start the recurring tasks scheduler
    recurringTasksService.startScheduler();
    
    isInitialized = true;
    console.log('✅ All services initialized successfully');
  } catch (error) {
    console.error('❌ Failed to initialize services:', error);
  }
}

// Auto-initialize when the module is imported
if (typeof window === 'undefined') {
  // Only run on server side
  initializeServices();
}
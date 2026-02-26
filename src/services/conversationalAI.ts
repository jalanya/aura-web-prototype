import { mockParkingService } from "./mockParkingService";

export type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  actions?: MessageAction[];
};

export type MessageAction = {
  type:
    | "book_spot"
    | "view_reservations"
    | "cancel_reservation"
    | "modify_reservation";
  label: string;
  data?: any;
};

type Intent =
  | "greeting"
  | "book_parking"
  | "view_reservations"
  | "cancel_reservation"
  | "check_availability"
  | "get_recommendation"
  | "update_preferences"
  | "help"
  | "unknown";

class ConversationalAI {
  private conversationContext: Map<string, any> = new Map();

  private detectIntent(userMessage: string): Intent {
    const msg = userMessage.toLowerCase();

    if (
      /(hi|hello|hey|good morning|good afternoon)/i.test(msg)
    ) {
      return "greeting";
    }
    if (
      /(book|reserve|need|want).*parking/i.test(msg) ||
      /park.*tomorrow/i.test(msg)
    ) {
      return "book_parking";
    }
    if (
      /(show|view|see|list).*reservation/i.test(msg) ||
      /my bookings/i.test(msg)
    ) {
      return "view_reservations";
    }
    if (
      /cancel.*reservation/i.test(msg) ||
      /cancel.*booking/i.test(msg)
    ) {
      return "cancel_reservation";
    }
    if (
      /(check|show).*availab/i.test(msg) ||
      /spots available/i.test(msg)
    ) {
      return "check_availability";
    }
    if (/recommend|suggest|best spot/i.test(msg)) {
      return "get_recommendation";
    }
    if (/prefer|ev charging|accessible|settings/i.test(msg)) {
      return "update_preferences";
    }
    if (/help|what can you do/i.test(msg)) {
      return "help";
    }

    return "unknown";
  }

  private extractDate(userMessage: string): string {
    const today = new Date();
    const msg = userMessage.toLowerCase();

    if (/tomorrow/i.test(msg)) {
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      return tomorrow.toISOString().split("T")[0];
    }
    if (/today/i.test(msg)) {
      return today.toISOString().split("T")[0];
    }
    if (/next week/i.test(msg)) {
      const nextWeek = new Date(today);
      nextWeek.setDate(nextWeek.getDate() + 7);
      return nextWeek.toISOString().split("T")[0];
    }

    // Default to tomorrow
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split("T")[0];
  }

  async processMessage(
    userMessage: string,
    userId: string,
  ): Promise<Message> {
    const intent = this.detectIntent(userMessage);

    let responseContent = "";
    let actions: MessageAction[] = [];

    switch (intent) {
      case "greeting":
        responseContent = `Hi there! 👋 I'm Aura, your workplace assistant. I can help you with parking reservations. Would you like to:\n\n• Book parking for tomorrow\n• View your reservations\n• Check parking availability\n• Get a recommended spot`;
        actions = [
          { type: "book_spot", label: "Book Parking" },
          {
            type: "view_reservations",
            label: "My Reservations",
          },
        ];
        break;

      case "book_parking":
        const date = this.extractDate(userMessage);
        const recommended =
          mockParkingService.getRecommendedSpot(date, userId);

        if (recommended) {
          const dateStr = new Date(date).toLocaleDateString(
            "en-US",
            {
              weekday: "long",
              month: "short",
              day: "numeric",
            },
          );

          responseContent = `I found a great spot for you on ${dateStr}! 🎉\n\n📍 **${recommended.zone}** - Spot ${recommended.spotNumber}\n🏢 ${recommended.level}\n${recommended.distance ? `📏 ${recommended.distance}` : ""}\n${recommended.isEVCharging ? "⚡ EV Charging available" : ""}\n${recommended.isAccessible ? "♿ Accessible" : ""}\n\nWould you like me to book this spot?`;

          actions = [
            {
              type: "book_spot",
              label: "Book This Spot",
              data: { spotId: recommended.id, date },
            },
          ];
        } else {
          responseContent = `I'm sorry, there are no available spots for that date. Would you like to try a different date?`;
        }
        break;

      case "check_availability":
        const checkDate = this.extractDate(userMessage);
        const stats =
          mockParkingService.getParkingStats(checkDate);
        const dateStr = new Date(checkDate).toLocaleDateString(
          "en-US",
          {
            weekday: "long",
            month: "short",
            day: "numeric",
          },
        );

        responseContent = `Here's the parking availability for ${dateStr}:\n\n✅ Available: ${stats.available} spots\n📅 Reserved: ${stats.reserved} spots\n📊 Occupancy: ${stats.occupancyRate}%\n\nWould you like me to find you a spot?`;

        actions = [{ type: "book_spot", label: "Find a Spot" }];
        break;

      case "view_reservations":
        const reservations =
          mockParkingService.getUserReservations(userId);
        const activeReservations = reservations.filter(
          (r) => r.status === "active",
        );

        if (activeReservations.length > 0) {
          responseContent = `You have ${activeReservations.length} active reservation(s):\n\n`;
          activeReservations.forEach((res, idx) => {
            const resDate = new Date(
              res.date,
            ).toLocaleDateString("en-US", {
              weekday: "short",
              month: "short",
              day: "numeric",
            });
            responseContent += `${idx + 1}. **${resDate}**\n   📍 ${res.spot.zone} - Spot ${res.spot.spotNumber}\n   ⏰ ${res.startTime} - ${res.endTime}\n\n`;
          });
        } else {
          responseContent = `You don't have any active reservations. Would you like to book parking?`;
          actions = [
            { type: "book_spot", label: "Book Parking" },
          ];
        }
        break;

      case "get_recommendation":
        const recDate = this.extractDate(userMessage);
        const recSpot = mockParkingService.getRecommendedSpot(
          recDate,
          userId,
        );

        if (recSpot) {
          responseContent = `Based on your preferences, I recommend:\n\n📍 **${recSpot.zone}** - Spot ${recSpot.spotNumber}\n🏢 ${recSpot.level}\n${recSpot.distance ? `📏 ${recSpot.distance}` : ""}\n${recSpot.isEVCharging ? "⚡ EV Charging available" : ""}\n${recSpot.isAccessible ? "♿ Accessible" : ""}`;

          actions = [
            {
              type: "book_spot",
              label: "Book This Spot",
              data: { spotId: recSpot.id, date: recDate },
            },
          ];
        }
        break;

      case "help":
        responseContent = `I'm here to help! Here's what I can do:\n\n🅿️ **Parking Management**\n• Book parking spots\n• View your reservations\n• Cancel or modify bookings\n• Check availability\n\n💡 **Smart Features**\n• Get personalized spot recommendations\n• Set preferences (EV charging, accessible spots)\n• Receive proactive reminders\n\nJust ask me in plain English, like "Book parking for tomorrow" or "Show my reservations"`;
        break;

      default:
        responseContent = `I'm not sure I understand. I can help you with parking reservations. Try asking me to:\n\n• "Book parking for tomorrow"\n• "Show my reservations"\n• "Check availability"\n• "Recommend a spot"`;
        break;
    }

    // Simulate AI processing delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    return {
      id: `msg-${Date.now()}`,
      role: "assistant",
      content: responseContent,
      timestamp: new Date(),
      actions,
    };
  }

  getProactiveNudge(userId: string): Message | null {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split("T")[0];

    const reservations =
      mockParkingService.getUserReservations(userId);
    const hasTomorrowReservation = reservations.some(
      (r) => r.date === tomorrowStr && r.status === "active",
    );

    if (!hasTomorrowReservation && Math.random() > 0.5) {
      return {
        id: `nudge-${Date.now()}`,
        role: "assistant",
        content: `👋 Good morning! I noticed you don't have parking booked for tomorrow. Would you like me to find you a spot?`,
        timestamp: new Date(),
        actions: [
          { type: "book_spot", label: "Book for Tomorrow" },
        ],
      };
    }

    return null;
  }
}

export const conversationalAI = new ConversationalAI();
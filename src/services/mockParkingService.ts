export type ParkingSpot = {
  id: string;
  zone: string;
  spotNumber: string;
  level: string;
  isAvailable: boolean;
  isEVCharging?: boolean;
  isAccessible?: boolean;
  distance?: string;
};

export type Reservation = {
  id: string;
  userId: string;
  spotId: string;
  spot: ParkingSpot;
  date: string;
  startTime: string;
  endTime: string;
  status: 'active' | 'completed' | 'cancelled';
  createdAt: string;
};

export type UserPreferences = {
  userId: string;
  preferredZones: string[];
  needsEVCharging: boolean;
  needsAccessible: boolean;
  notificationsEnabled: boolean;
};

// Mock parking data
const mockParkingSpots: ParkingSpot[] = [
  { id: 'P1-A-001', zone: 'Zone A', spotNumber: '001', level: 'Level 1', isAvailable: true, distance: '50m from entrance' },
  { id: 'P1-A-002', zone: 'Zone A', spotNumber: '002', level: 'Level 1', isAvailable: false },
  { id: 'P1-A-003', zone: 'Zone A', spotNumber: '003', level: 'Level 1', isAvailable: true, isEVCharging: true, distance: '60m from entrance' },
  { id: 'P1-A-004', zone: 'Zone A', spotNumber: '004', level: 'Level 1', isAvailable: true, isAccessible: true, distance: '30m from entrance' },
  { id: 'P1-B-001', zone: 'Zone B', spotNumber: '001', level: 'Level 1', isAvailable: true, distance: '100m from entrance' },
  { id: 'P1-B-002', zone: 'Zone B', spotNumber: '002', level: 'Level 1', isAvailable: true },
  { id: 'P2-A-001', zone: 'Zone A', spotNumber: '001', level: 'Level 2', isAvailable: false },
  { id: 'P2-A-002', zone: 'Zone A', spotNumber: '002', level: 'Level 2', isAvailable: true, distance: '80m from entrance' },
  { id: 'P2-B-001', zone: 'Zone B', spotNumber: '001', level: 'Level 2', isAvailable: true, isEVCharging: true, distance: '120m from entrance' },
  { id: 'P2-B-002', zone: 'Zone B', spotNumber: '002', level: 'Level 2', isAvailable: true },
];

class MockParkingService {
  private reservations: Reservation[] = [];
  private preferences: Map<string, UserPreferences> = new Map();
  private spots: ParkingSpot[] = [...mockParkingSpots];

  constructor() {
    // Initialize with some mock reservations
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    this.reservations = [
      {
        id: 'RES-001',
        userId: '1',
        spotId: 'P1-A-001',
        spot: this.spots.find(s => s.id === 'P1-A-001')!,
        date: tomorrow.toISOString().split('T')[0],
        startTime: '09:00',
        endTime: '17:00',
        status: 'active',
        createdAt: new Date().toISOString(),
      },
    ];
  }

  getAvailableSpots(date: string, preferences?: Partial<UserPreferences>): ParkingSpot[] {
    let available = this.spots.filter(spot => {
      // Check if spot is already reserved for this date
      const isReserved = this.reservations.some(
        res => res.spotId === spot.id && res.date === date && res.status === 'active'
      );
      return spot.isAvailable && !isReserved;
    });

    // Apply preference filters
    if (preferences?.needsEVCharging) {
      available = available.filter(spot => spot.isEVCharging);
    }
    if (preferences?.needsAccessible) {
      available = available.filter(spot => spot.isAccessible);
    }
    if (preferences?.preferredZones && preferences.preferredZones.length > 0) {
      const preferredSpots = available.filter(spot => 
        preferences.preferredZones!.includes(spot.zone)
      );
      if (preferredSpots.length > 0) {
        return preferredSpots;
      }
    }

    return available;
  }

  getRecommendedSpot(date: string, userId: string): ParkingSpot | null {
    const userPrefs = this.preferences.get(userId);
    const available = this.getAvailableSpots(date, userPrefs);

    if (available.length === 0) return null;

    // Simple recommendation logic: prioritize accessible, then EV, then closest
    const accessible = available.find(s => s.isAccessible);
    if (accessible && userPrefs?.needsAccessible) return accessible;

    const evCharging = available.find(s => s.isEVCharging);
    if (evCharging && userPrefs?.needsEVCharging) return evCharging;

    // Return spot with distance info (closest)
    const withDistance = available.filter(s => s.distance);
    if (withDistance.length > 0) return withDistance[0];

    return available[0];
  }

  createReservation(
    userId: string,
    spotId: string,
    date: string,
    startTime: string,
    endTime: string
  ): Reservation {
    const spot = this.spots.find(s => s.id === spotId);
    if (!spot) throw new Error('Spot not found');

    const reservation: Reservation = {
      id: `RES-${Date.now()}`,
      userId,
      spotId,
      spot,
      date,
      startTime,
      endTime,
      status: 'active',
      createdAt: new Date().toISOString(),
    };

    this.reservations.push(reservation);
    return reservation;
  }

  getUserReservations(userId: string): Reservation[] {
    return this.reservations
      .filter(res => res.userId === userId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  cancelReservation(reservationId: string): boolean {
    const reservation = this.reservations.find(r => r.id === reservationId);
    if (reservation) {
      reservation.status = 'cancelled';
      return true;
    }
    return false;
  }

  modifyReservation(
    reservationId: string,
    updates: { date?: string; startTime?: string; endTime?: string }
  ): Reservation | null {
    const reservation = this.reservations.find(r => r.id === reservationId);
    if (reservation) {
      Object.assign(reservation, updates);
      return reservation;
    }
    return null;
  }

  getUserPreferences(userId: string): UserPreferences {
    if (!this.preferences.has(userId)) {
      this.preferences.set(userId, {
        userId,
        preferredZones: [],
        needsEVCharging: false,
        needsAccessible: false,
        notificationsEnabled: true,
      });
    }
    return this.preferences.get(userId)!;
  }

  updateUserPreferences(userId: string, preferences: Partial<UserPreferences>): UserPreferences {
    const current = this.getUserPreferences(userId);
    const updated = { ...current, ...preferences };
    this.preferences.set(userId, updated);
    return updated;
  }

  getZones(): string[] {
    return Array.from(new Set(this.spots.map(s => s.zone)));
  }

  getParkingStats(date: string) {
    const total = this.spots.length;
    const reserved = this.reservations.filter(
      res => res.date === date && res.status === 'active'
    ).length;
    const available = total - reserved;

    return {
      total,
      reserved,
      available,
      occupancyRate: Math.round((reserved / total) * 100),
    };
  }
}

export const mockParkingService = new MockParkingService();

import { useState, useEffect } from 'react';
import { Calendar, MapPin, Clock, X, Edit2, CheckCircle, XCircle } from 'lucide-react';
import { mockParkingService, Reservation } from '../services/mockParkingService';
import type { User } from '../App';
import { Button } from './ui/button';
import { Card } from './ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';

type ReservationsViewProps = {
  user: User;
};

export function ReservationsView({ user }: ReservationsViewProps) {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [selectedTab, setSelectedTab] = useState<'active' | 'past'>('active');
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    loadReservations();
  }, [user.id]);

  const loadReservations = () => {
    const allReservations = mockParkingService.getUserReservations(user.id);
    setReservations(allReservations);
  };

  const handleCancelReservation = (reservationId: string) => {
    setCancellingId(reservationId);
  };

  const confirmCancel = () => {
    if (cancellingId) {
      mockParkingService.cancelReservation(cancellingId);
      loadReservations();
      setCancellingId(null);
    }
  };

  const activeReservations = reservations.filter(r => r.status === 'active');
  const pastReservations = reservations.filter(r => r.status !== 'active');
  const displayedReservations = selectedTab === 'active' ? activeReservations : pastReservations;

  return (
    <div className="h-full overflow-y-auto bg-gradient-to-br from-indigo-50 to-purple-50 pb-20">
      <div className="p-4">
        {/* Header */}
        <div className="mb-4">
          <div className="mb-2">My Reservations</div>
          <p className="text-sm text-gray-600">View and manage your parking bookings</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setSelectedTab('active')}
            className={`flex-1 py-2 px-4 rounded-lg text-sm transition-colors ${
              selectedTab === 'active'
                ? 'bg-indigo-500 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            Active ({activeReservations.length})
          </button>
          <button
            onClick={() => setSelectedTab('past')}
            className={`flex-1 py-2 px-4 rounded-lg text-sm transition-colors ${
              selectedTab === 'past'
                ? 'bg-indigo-500 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-50'
            }`}
          >
            History ({pastReservations.length})
          </button>
        </div>

        {/* Reservations List */}
        <div className="space-y-3">
          {displayedReservations.length === 0 ? (
            <Card className="p-8 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Calendar className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-600 mb-1">
                {selectedTab === 'active' ? 'No active reservations' : 'No past reservations'}
              </p>
              <p className="text-sm text-gray-500">
                {selectedTab === 'active' && 'Book a spot to get started'}
              </p>
            </Card>
          ) : (
            displayedReservations.map((reservation) => (
              <Card
                key={reservation.id}
                className={`shadow-md ${
                  reservation.status === 'active'
                    ? 'border-l-4 border-l-indigo-500'
                    : 'opacity-75'
                }`}
              >
                <div className="p-4">
                  {/* Status Badge */}
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className={`text-xs px-2 py-1 rounded-full flex items-center gap-1 ${
                        reservation.status === 'active'
                          ? 'bg-green-50 text-green-700'
                          : reservation.status === 'cancelled'
                          ? 'bg-red-50 text-red-700'
                          : 'bg-gray-50 text-gray-700'
                      }`}
                    >
                      {reservation.status === 'active' && <CheckCircle className="w-3 h-3" />}
                      {reservation.status === 'cancelled' && <XCircle className="w-3 h-3" />}
                      {reservation.status === 'active' ? 'Active' : 
                       reservation.status === 'cancelled' ? 'Cancelled' : 'Completed'}
                    </span>
                    <span className="text-xs text-gray-500">#{reservation.id}</span>
                  </div>

                  {/* Reservation Details */}
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      <span className="text-sm">
                        {new Date(reservation.date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          month: 'long',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      <span className="text-sm">
                        {reservation.spot.zone} - Spot {reservation.spot.spotNumber}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      <span className="text-sm">
                        {reservation.startTime} - {reservation.endTime}
                      </span>
                    </div>
                  </div>

                  {/* Spot Features */}
                  {(reservation.spot.isEVCharging || reservation.spot.isAccessible) && (
                    <div className="flex gap-2 mb-4">
                      {reservation.spot.isEVCharging && (
                        <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded">
                          ⚡ EV Charging
                        </span>
                      )}
                      {reservation.spot.isAccessible && (
                        <span className="text-xs bg-purple-50 text-purple-700 px-2 py-1 rounded">
                          ♿ Accessible
                        </span>
                      )}
                    </div>
                  )}

                  {/* Actions */}
                  {reservation.status === 'active' && (
                    <div className="flex gap-2 pt-3 border-t border-gray-100">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => handleCancelReservation(reservation.id)}
                      >
                        <X className="w-3 h-3 mr-1" />
                        Cancel
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            ))
          )}
        </div>

        {/* Cancel Confirmation Dialog */}
        <AlertDialog open={!!cancellingId} onOpenChange={() => setCancellingId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Cancel Reservation?</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to cancel this parking reservation? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Keep Reservation</AlertDialogCancel>
              <AlertDialogAction onClick={confirmCancel} className="bg-red-500 hover:bg-red-600">
                Yes, Cancel
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}

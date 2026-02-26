import { useState, useEffect } from 'react';
import { Calendar, MapPin, Clock, Zap, TrendingUp, MessageSquare } from 'lucide-react';
import { mockParkingService } from '../services/mockParkingService';
import { conversationalAI } from '../services/conversationalAI';
import type { User } from '../App';
import type { ViewType } from '../App';
import { Button } from './ui/button';
import { Card } from './ui/card';

type DashboardViewProps = {
  user: User;
  onNavigate: (view: ViewType) => void;
};

export function DashboardView({ user, onNavigate }: DashboardViewProps) {
  const [upcomingReservation, setUpcomingReservation] = useState<any>(null);
  const [stats, setStats] = useState({ available: 0, total: 0, occupancyRate: 0 });
  const [showNudge, setShowNudge] = useState(false);
  const [nudgeMessage, setNudgeMessage] = useState('');

  useEffect(() => {
    // Get upcoming reservation
    const reservations = mockParkingService.getUserReservations(user.id);
    const active = reservations.filter(r => r.status === 'active');
    if (active.length > 0) {
      setUpcomingReservation(active[0]);
    }

    // Get parking stats for tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];
    const parkingStats = mockParkingService.getParkingStats(tomorrowStr);
    setStats(parkingStats);

    // Check for proactive nudge
    const nudge = conversationalAI.getProactiveNudge(user.id);
    if (nudge) {
      setNudgeMessage(nudge.content);
      setShowNudge(true);
    }
  }, [user.id]);

  const handleQuickBook = () => {
    onNavigate('chat');
  };

  return (
    <div className="h-full overflow-y-auto bg-gradient-to-br from-indigo-50 to-purple-50 pb-20">
      <div className="p-4 space-y-4">
        {/* Proactive Nudge */}
        {showNudge && (
          <Card className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-0 shadow-lg">
            <div className="p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <p className="text-sm mb-3">{nudgeMessage}</p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={handleQuickBook}
                    >
                      Book Now
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-white hover:bg-white/20"
                      onClick={() => setShowNudge(false)}
                    >
                      Dismiss
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={handleQuickBook}
            className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow border border-gray-100"
          >
            <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center mb-2">
              <Calendar className="w-5 h-5 text-indigo-600" />
            </div>
            <div className="text-sm">Book Parking</div>
            <p className="text-xs text-gray-500 mt-1">Find a spot</p>
          </button>

          <button
            onClick={() => onNavigate('reservations')}
            className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow border border-gray-100"
          >
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mb-2">
              <MapPin className="w-5 h-5 text-purple-600" />
            </div>
            <div className="text-sm">My Bookings</div>
            <p className="text-xs text-gray-500 mt-1">View & manage</p>
          </button>
        </div>

        {/* Upcoming Reservation */}
        {upcomingReservation && (
          <Card className="shadow-md border-0 border-l-4 border-l-indigo-500 bg-white">
            <div className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                    <Calendar className="w-4 h-4 text-indigo-600" />
                  </div>
                  <div className="text-sm">Next Reservation</div>
                </div>
                <span className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full">
                  Active
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-sm">
                    {new Date(upcomingReservation.date).toLocaleDateString('en-US', {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span className="text-sm">
                    {upcomingReservation.spot.zone} - Spot {upcomingReservation.spot.spotNumber}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <span className="text-sm">
                    {upcomingReservation.startTime} - {upcomingReservation.endTime}
                  </span>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Parking Availability */}
        <Card className="shadow-md">
          <div className="p-4">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-green-600" />
              </div>
              <div className="text-sm">Tomorrow's Availability</div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="text-center">
                <div className="text-2xl text-green-600">{stats.available}</div>
                <p className="text-xs text-gray-500 mt-1">Available</p>
              </div>
              <div className="text-center">
                <div className="text-2xl text-gray-600">{stats.total}</div>
                <p className="text-xs text-gray-500 mt-1">Total Spots</p>
              </div>
              <div className="text-center">
                <div className="text-2xl text-indigo-600">{stats.occupancyRate}%</div>
                <p className="text-xs text-gray-500 mt-1">Occupancy</p>
              </div>
            </div>

            {stats.available < 5 && (
              <div className="mt-3 p-2 bg-orange-50 border border-orange-200 rounded-lg">
                <p className="text-xs text-orange-700 flex items-center gap-1">
                  <Zap className="w-3 h-3" />
                  Limited availability - book soon!
                </p>
              </div>
            )}
          </div>
        </Card>

        {/* AI Features Preview */}
        <Card className="shadow-md bg-gradient-to-br from-gray-50 to-white">
          <div className="p-4">
            <div className="text-sm mb-3">Smart Features</div>
            <div className="space-y-2">
              <div className="flex items-start gap-2 text-sm">
                <div className="w-5 h-5 bg-indigo-100 rounded flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Zap className="w-3 h-3 text-indigo-600" />
                </div>
                <div>
                  <p className="text-sm">Personalized Recommendations</p>
                  <p className="text-xs text-gray-500">Spots matched to your preferences</p>
                </div>
              </div>
              <div className="flex items-start gap-2 text-sm">
                <div className="w-5 h-5 bg-purple-100 rounded flex items-center justify-center flex-shrink-0 mt-0.5">
                  <TrendingUp className="w-3 h-3 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm">Predictive Insights</p>
                  <p className="text-xs text-gray-500">Anticipated demand patterns</p>
                </div>
              </div>
              <div className="flex items-start gap-2 text-sm">
                <div className="w-5 h-5 bg-green-100 rounded flex items-center justify-center flex-shrink-0 mt-0.5">
                  <MessageSquare className="w-3 h-3 text-green-600" />
                </div>
                <div>
                  <p className="text-sm">Proactive Assistance</p>
                  <p className="text-xs text-gray-500">Helpful reminders and suggestions</p>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Talk to Aura CTA */}
        <button
          onClick={() => onNavigate('chat')}
          className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl p-4 shadow-lg hover:shadow-xl transition-shadow"
        >
          <MessageSquare className="w-5 h-5 mx-auto mb-2" />
          <div className="text-sm">Talk to Aura</div>
          <p className="text-xs text-indigo-100 mt-1">
            "Book parking for tomorrow morning"
          </p>
        </button>
      </div>
    </div>
  );
}

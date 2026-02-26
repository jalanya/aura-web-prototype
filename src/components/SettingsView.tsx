import { useState, useEffect } from 'react';
import { Bell, Zap, MapPin, User, ChevronRight, Save } from 'lucide-react';
import { mockParkingService, UserPreferences } from '../services/mockParkingService';
import type { User as AppUser } from '../App';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { Checkbox } from './ui/checkbox';

type SettingsViewProps = {
  user: AppUser;
};

export function SettingsView({ user }: SettingsViewProps) {
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    const prefs = mockParkingService.getUserPreferences(user.id);
    setPreferences(prefs);
  }, [user.id]);

  const handleSave = () => {
    if (preferences) {
      mockParkingService.updateUserPreferences(user.id, preferences);
      setSaveMessage('Preferences saved successfully!');
      setTimeout(() => setSaveMessage(''), 3000);
    }
  };

  const handleZoneToggle = (zone: string) => {
    if (!preferences) return;

    const newZones = preferences.preferredZones.includes(zone)
      ? preferences.preferredZones.filter(z => z !== zone)
      : [...preferences.preferredZones, zone];

    setPreferences({
      ...preferences,
      preferredZones: newZones,
    });
  };

  if (!preferences) {
    return (
      <div className="h-full flex items-center justify-center">
        <div>Loading...</div>
      </div>
    );
  }

  const availableZones = mockParkingService.getZones();

  return (
    <div className="h-full overflow-y-auto bg-gradient-to-br from-indigo-50 to-purple-50 pb-20">
      <div className="p-4 space-y-4">
        {/* Header */}
        <div className="mb-4">
          <div className="mb-2">Settings</div>
          <p className="text-sm text-gray-600">Customize your parking preferences</p>
        </div>

        {/* Save Message */}
        {saveMessage && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
            {saveMessage}
          </div>
        )}

        {/* User Profile */}
        <Card className="shadow-md">
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                <User className="w-4 h-4 text-indigo-600" />
              </div>
              <div className="text-sm">Profile</div>
            </div>
            <div className="space-y-2">
              <div>
                <p className="text-sm text-gray-500">Name</p>
                <p className="text-sm">{user.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="text-sm">{user.email}</p>
              </div>
            </div>
          </div>
        </Card>

        {/* Parking Preferences */}
        <Card className="shadow-md">
          <div className="p-4">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <MapPin className="w-4 h-4 text-purple-600" />
              </div>
              <div className="text-sm">Parking Preferences</div>
            </div>

            <div className="space-y-4">
              {/* Preferred Zones */}
              <div>
                <Label className="text-sm mb-2 block">Preferred Zones</Label>
                <p className="text-xs text-gray-500 mb-3">
                  Select zones you prefer for parking recommendations
                </p>
                <div className="space-y-2">
                  {availableZones.map((zone) => (
                    <div key={zone} className="flex items-center space-x-2">
                      <Checkbox
                        id={`zone-${zone}`}
                        checked={preferences.preferredZones.includes(zone)}
                        onCheckedChange={() => handleZoneToggle(zone)}
                      />
                      <label
                        htmlFor={`zone-${zone}`}
                        className="text-sm cursor-pointer"
                      >
                        {zone}
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* EV Charging */}
              <div className="flex items-center justify-between py-3 border-t border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Zap className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <Label htmlFor="ev-charging" className="text-sm">EV Charging</Label>
                    <p className="text-xs text-gray-500">Prioritize spots with EV charging</p>
                  </div>
                </div>
                <Switch
                  id="ev-charging"
                  checked={preferences.needsEVCharging}
                  onCheckedChange={(checked) =>
                    setPreferences({ ...preferences, needsEVCharging: checked })
                  }
                />
              </div>

              {/* Accessible */}
              <div className="flex items-center justify-between py-3 border-t border-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <span className="text-sm">♿</span>
                  </div>
                  <div>
                    <Label htmlFor="accessible" className="text-sm">Accessible Parking</Label>
                    <p className="text-xs text-gray-500">Require accessible parking spots</p>
                  </div>
                </div>
                <Switch
                  id="accessible"
                  checked={preferences.needsAccessible}
                  onCheckedChange={(checked) =>
                    setPreferences({ ...preferences, needsAccessible: checked })
                  }
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Notifications */}
        <Card className="shadow-md">
          <div className="p-4">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                <Bell className="w-4 h-4 text-orange-600" />
              </div>
              <div className="text-sm">Notifications</div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="notifications" className="text-sm">Push Notifications</Label>
                <p className="text-xs text-gray-500">Receive reminders and updates</p>
              </div>
              <Switch
                id="notifications"
                checked={preferences.notificationsEnabled}
                onCheckedChange={(checked) =>
                  setPreferences({ ...preferences, notificationsEnabled: checked })
                }
              />
            </div>
          </div>
        </Card>

        {/* About */}
        <Card className="shadow-md bg-gradient-to-br from-gray-50 to-white">
          <div className="p-4">
            <div className="text-sm mb-3">About Aura</div>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-center justify-between py-2">
                <span>Version</span>
                <span className="text-gray-900">1.0.0 (Phase 0)</span>
              </div>
              <div className="flex items-center justify-between py-2 border-t border-gray-100">
                <span>Environment</span>
                <span className="text-indigo-600">Mock Prototype</span>
              </div>
              <div className="flex items-center justify-between py-2 border-t border-gray-100">
                <span>Data Persistence</span>
                <span className="text-gray-900">Local Only</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Save Button */}
        <Button onClick={handleSave} className="w-full bg-indigo-500 hover:bg-indigo-600">
          <Save className="w-4 h-4 mr-2" />
          Save Preferences
        </Button>
      </div>
    </div>
  );
}

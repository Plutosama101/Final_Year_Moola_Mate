
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Edit, 
  LogOut, 
  Wallet,
  Settings,
  Bell,
  Shield,
  Save,
  X
} from 'lucide-react';
import { useUser } from '@/contexts/UserContext';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

const Profile = () => {
  const { user, logout, role, updateProfile, isDemo } = useUser();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editData, setEditData] = useState({
    full_name: user?.user_metadata?.full_name || user?.user_metadata?.name || '',
    phone_number: user?.user_metadata?.phone_number || user?.user_metadata?.phone || '',
    department: user?.user_metadata?.department || '',
    matric_number: user?.user_metadata?.matric_number || ''
  });

  // Get wallet balance from localStorage for demo
  const walletBalance = localStorage.getItem('nigerianWallet') || '5000';

  const handleLogout = async () => {
    await logout();
    toast({
      title: "Logged out",
      description: "You have been successfully logged out",
    });
    navigate('/');
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      const { error: authError } = await updateProfile({
        full_name: editData.full_name,
        name: editData.full_name, // Keep both for compatibility
        phone_number: editData.phone_number,
        phone: editData.phone_number, // Keep both for compatibility
        department: editData.department,
        matric_number: editData.matric_number
      });

      if (authError) {
        console.error('Auth update error:', authError);
        toast({
          title: "Update Failed",
          description: "Failed to update profile. Please try again.",
          variant: "destructive",
        });
        return;
      }

      // Try to update profile table if it exists (skipped in demo mode)
      if (!isDemo) try {
        const { error: profileError } = await supabase
          .from('profiles')
          .upsert({
            user_id: user?.id,
            email: user?.email,
            full_name: editData.full_name,
            phone_number: editData.phone_number,
            department: editData.department,
            matric_number: editData.matric_number,
            role: role === 'student' ? 'student' : 'vendor'
          }, {
            onConflict: 'user_id'
          });

        if (profileError) {
          console.log('Profile table update failed (may not exist):', profileError);
        }
      } catch (profileTableError) {
        console.log('Profile table does not exist or other error:', profileTableError);
      }

      toast({
        title: "Profile Updated",
        description: "Your profile has been updated successfully",
      });
      setIsEditing(false);
    } catch (error) {
      console.error('Error updating profile:', error);
      toast({
        title: "Update Failed",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditData({
      full_name: user?.user_metadata?.full_name || user?.user_metadata?.name || '',
      phone_number: user?.user_metadata?.phone_number || user?.user_metadata?.phone || '',
      department: user?.user_metadata?.department || '',
      matric_number: user?.user_metadata?.matric_number || ''
    });
    setIsEditing(false);
  };

  const displayName = user?.user_metadata?.full_name || user?.user_metadata?.name || user?.email?.split('@')[0] || 'You';

  return (
    <div className="pb-24">
      <div className="px-4 pt-6 pb-2 flex items-center gap-4">
        <div className="shrink-0 w-16 h-16 rounded-full border-2 border-ink bg-lilac font-display text-2xl font-extrabold flex items-center justify-center -rotate-3">
          {displayName.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="eyebrow">{role === 'student' ? 'Student' : 'Vendor'}</p>
          <h1 className="truncate text-[1.75rem] leading-tight font-extrabold">{displayName}</h1>
          {user?.user_metadata?.department && (
            <p className="text-sm text-muted-foreground truncate">{user.user_metadata.department}</p>
          )}
        </div>
      </div>

      <div className="px-4 pt-4 space-y-4">
        {role === 'student' && (
          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full flex items-center justify-between rounded-2xl border-2 border-ink bg-butter px-5 py-4 text-left shadow-sticker press"
          >
            <div>
              <p className="eyebrow text-ink/70 flex items-center gap-1.5"><Wallet className="w-3.5 h-3.5" />Wallet</p>
              <p className="font-display text-3xl font-extrabold tabular-nums">₦{Number(walletBalance).toLocaleString()}</p>
            </div>
            <span className="text-sm font-semibold underline underline-offset-4 decoration-2">Top up</span>
          </button>
        )}

        {/* Profile Information */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="text-lg">Your details</CardTitle>
            {!isEditing ? (
              <Button 
                variant="ghost" 
                size="sm"
                aria-label="Edit details"
                onClick={() => setIsEditing(true)}
              >
                <Edit className="w-4 h-4" />
              </Button>
            ) : (
              <div className="flex space-x-2">
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={handleCancelEdit}
                  disabled={isSaving}
                >
                  <X className="w-4 h-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm"
                  onClick={handleSaveProfile}
                  disabled={isSaving}
                >
                  <Save className="w-4 h-4" />
                </Button>
              </div>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <Mail className="w-5 h-5 text-ink/45" />
                <div className="flex-1">
                  <Label className="text-xs text-muted-foreground">Email</Label>
                  <p className="font-medium">{user?.email}</p>
                </div>
              </div>

              <Separator />

              <div className="flex items-center space-x-3">
                <User className="w-5 h-5 text-ink/45" />
                <div className="flex-1">
                  <Label className="text-xs text-muted-foreground">Full Name</Label>
                  {isEditing ? (
                    <Input 
                      value={editData.full_name}
                      onChange={(e) => setEditData({...editData, full_name: e.target.value})}
                      className="mt-1"
                      placeholder="Enter your full name"
                    />
                  ) : (
                    <p className="font-medium">{user?.user_metadata?.full_name || user?.user_metadata?.name || 'Not set'}</p>
                  )}
                </div>
              </div>

              {role === 'student' && (
                <>
                  <Separator />
                  <div className="flex items-center space-x-3">
                    <Shield className="w-5 h-5 text-ink/45" />
                    <div className="flex-1">
                      <Label className="text-xs text-muted-foreground">Matric Number</Label>
                      {isEditing ? (
                        <Input 
                          value={editData.matric_number}
                          onChange={(e) => setEditData({...editData, matric_number: e.target.value})}
                          className="mt-1"
                          placeholder="Enter your matric number"
                        />
                      ) : (
                        <p className="font-medium">{user?.user_metadata?.matric_number || 'Not set'}</p>
                      )}
                    </div>
                  </div>

                  <Separator />

                  <div className="flex items-center space-x-3">
                    <MapPin className="w-5 h-5 text-ink/45" />
                    <div className="flex-1">
                      <Label className="text-xs text-muted-foreground">Department</Label>
                      {isEditing ? (
                        <Input 
                          value={editData.department}
                          onChange={(e) => setEditData({...editData, department: e.target.value})}
                          className="mt-1"
                          placeholder="Enter your department"
                        />
                      ) : (
                        <p className="font-medium">{user?.user_metadata?.department || 'Not set'}</p>
                      )}
                    </div>
                  </div>
                </>
              )}

              <Separator />

              <div className="flex items-center space-x-3">
                <Phone className="w-5 h-5 text-ink/45" />
                <div className="flex-1">
                  <Label className="text-xs text-muted-foreground">Phone Number</Label>
                  {isEditing ? (
                    <Input 
                      value={editData.phone_number}
                      onChange={(e) => setEditData({...editData, phone_number: e.target.value})}
                      className="mt-1"
                      placeholder="Enter your phone number"
                    />
                  ) : (
                    <p className="font-medium">{user?.user_metadata?.phone_number || user?.user_metadata?.phone || 'Not set'}</p>
                  )}
                </div>
              </div>
            </div>

            {isEditing && (
              <div className="flex space-x-2 pt-4">
                <Button 
                  onClick={handleSaveProfile} 
                  className="flex-1"
                  disabled={isSaving}
                >
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={handleCancelEdit}
                  className="flex-1"
                  disabled={isSaving}
                >
                  Cancel
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Button variant="outline" className="w-full" onClick={handleLogout}>
          <LogOut className="w-4 h-4" />
          {isDemo ? 'Log out and switch role' : 'Log out'}
        </Button>
      </div>
    </div>
  );
};

export default Profile;

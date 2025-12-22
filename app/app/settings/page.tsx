'use client';

import { useAuthStore } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from 'sonner';

export default function SettingsPage() {
  const { user, logout } = useAuthStore();

  const handleSave = () => {
    toast.success('Profile updated');
  };

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-8">
       <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your account and preferences.</p>
      </div>

      <Card>
         <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Update your personal information.</CardDescription>
         </CardHeader>
         <CardContent className="space-y-6">
             <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                   <AvatarImage src={`https://avatar.vercel.sh/${user?.email}`} />
                   <AvatarFallback>{user?.name?.[0]}</AvatarFallback>
                </Avatar>
                <Button variant="outline">Change Avatar</Button>
             </div>
             
             <div className="grid gap-2">
                <Label>First Name</Label>
                <Input defaultValue={user?.name} />
             </div>
             
              <div className="grid gap-2">
                <Label>Last Name</Label>
                <Input defaultValue={user?.lastname} />
             </div>
             
              <div className="grid gap-2">
                <Label>Email</Label>
                <Input defaultValue={user?.email} disabled />
             </div>
         </CardContent>
         <CardFooter className="flex justify-between">
            <Button variant="destructive" onClick={logout}>Sign Out</Button>
            <Button onClick={handleSave}>Save Changes</Button>
         </CardFooter>
      </Card>
    </div>
  );
}

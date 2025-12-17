import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth";

function UserNav({ color = 'teal' }) {
  const router = useRouter();
  const { user, signOut, isAuthenticated, signIn } = useAuth();

  const getUserDisplayName = () => {
    return user?.profile?.name || user?.profile?.preferred_username || user?.profile?.email || "User";
  };

  const getUserInitials = () => {
    const name = user?.profile?.name || user?.profile?.preferred_username || "";
    if (!name) return "U";
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const signOutHandler = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  if (!isAuthenticated || !user) {
    return (
      <Button
        onClick={() => signIn()}
        className={`bg-${color}-600 hover:bg-${color}-700 text-white text-sm`}
        size="sm"
      >
        Login
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <div className="flex items-center gap-2 cursor-pointer">
          <p className="text-gray-600 text-sm hidden md:block">
            Hi {getUserDisplayName()}
          </p>
          <Button
            variant="ghost"
            className="relative h-8 w-8 rounded-full bg-white hover:bg-gray-50"
          >
            <Avatar className={`h-8 w-8 bg-${color}-100 rounded-full`}>
              <AvatarFallback className={`font-nunito text-${color}-700 text-sm`}>
                {getUserInitials()}
              </AvatarFallback>
            </Avatar>
          </Button>
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-56"
        align="end"
        forceMount
      >
        <DropdownMenuItem
          className="font-nunito cursor-pointer"
          onClick={() => router.push("/user/my-account")}
        >
          My Account
        </DropdownMenuItem>
        <DropdownMenuItem className="font-nunito cursor-pointer" onClick={signOutHandler}>
          Log out
          <DropdownMenuShortcut>⇧⌘Q</DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default UserNav;
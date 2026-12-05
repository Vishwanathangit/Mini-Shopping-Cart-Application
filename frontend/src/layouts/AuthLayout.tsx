import { Moon, ShoppingBag, Sun } from 'lucide-react';
import { useTheme } from '@/components/common/theme-context';
import { Link, Outlet } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { APP_ROUTES } from '@/constants/routes';

export function AuthLayout() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12 sm:px-6">
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Toggle theme"
          onClick={() =>
            setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
          }
        >
          {resolvedTheme === 'dark' ? (
            <Sun className="size-4" />
          ) : (
            <Moon className="size-4" />
          )}
        </Button>
      </div>

      <Link
        to={APP_ROUTES.PRODUCTS}
        className="mb-8 flex items-center gap-2.5 text-xl font-bold tracking-tight text-foreground transition-opacity hover:opacity-90"
      >
        <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
          <ShoppingBag className="size-5" />
        </span>
        <span>CartCraft</span>
      </Link>

      <div className="w-full max-w-[420px]">
        <Outlet />
      </div>
    </div>
  );
}

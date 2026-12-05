import type { ReactNode } from 'react';
import {
  ArrowLeft,
  FileQuestion,
  Home,
  Lock,
  ServerCrash,
  ShieldAlert,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { APP_ROUTES } from '@/constants/routes';
import { useDocumentTitle } from '@/hooks/use-document-title';

interface ErrorPageProps {
  statusCode: 401 | 403 | 404 | 500;
  title: string;
  description: string;
  primaryActionLabel?: string;
  primaryActionTo?: string;
}

const ERROR_ICONS: Record<ErrorPageProps['statusCode'], ReactNode> = {
  401: <Lock className="size-7" />,
  403: <ShieldAlert className="size-7" />,
  404: <FileQuestion className="size-7" />,
  500: <ServerCrash className="size-7" />,
};

export function ErrorPage({
  statusCode,
  title,
  description,
  primaryActionLabel = 'Go to Products',
  primaryActionTo = APP_ROUTES.PRODUCTS,
}: ErrorPageProps) {
  useDocumentTitle(`${statusCode} ${title}`);
  const navigate = useNavigate();

  return (
    <div className="flex min-h-[65vh] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md text-center shadow-sm">
        <CardHeader className="items-center space-y-3">
          <div className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            {ERROR_ICONS[statusCode]}
          </div>
          <p className="text-xs font-semibold tracking-widest text-primary uppercase">
            Error {statusCode}
          </p>
          <CardTitle className="text-2xl tracking-tight">{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        </CardContent>
        <CardFooter className="flex flex-wrap justify-center gap-3">
          <Button variant="outline" onClick={() => navigate(-1)}>
            <ArrowLeft className="size-4" />
            Go Back
          </Button>
          <Button asChild>
            <Link to={primaryActionTo}>
              <Home className="size-4" />
              {primaryActionLabel}
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}

export function UnauthorizedPage() {
  return (
    <ErrorPage
      statusCode={401}
      title="Unauthorized"
      description="You need to sign in to view this page or perform this action."
      primaryActionLabel="Sign In"
      primaryActionTo={APP_ROUTES.LOGIN}
    />
  );
}

export function ForbiddenPage() {
  return (
    <ErrorPage
      statusCode={403}
      title="Access Forbidden"
      description="You do not have permission to access this resource."
    />
  );
}

export function NotFoundPage() {
  return (
    <ErrorPage
      statusCode={404}
      title="Page Not Found"
      description="The page you are looking for does not exist or may have been moved."
    />
  );
}

export function ServerErrorPage() {
  return (
    <ErrorPage
      statusCode={500}
      title="Internal Server Error"
      description="Something went wrong on our side. Please try again in a moment."
    />
  );
}

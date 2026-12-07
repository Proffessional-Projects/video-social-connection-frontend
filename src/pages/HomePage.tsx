import { Link } from 'react-router-dom'

import Typography from '@/components/core/Typography'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/routes'

const HomePage = () => {
  // TODO: Will be replaced by landing page components
  return (
    <section className="mx-auto flex max-w-4xl flex-1 flex-col items-center justify-center gap-6 py-12 text-center">
      <Typography variant="heading" className="text-balance">
        Discover and manage unforgettable party experiences
      </Typography>
      <Typography className="max-w-2xl text-muted-foreground">
        Browse party vendors, manage your events, and track insights from a
        single, intuitive dashboard tailored for both customers and vendors.
      </Typography>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <Button asChild>
          <Link to={ROUTES.DASHBOARD}>Go to dashboard</Link>
        </Button>
      </div>
    </section>
  )
}

export default HomePage

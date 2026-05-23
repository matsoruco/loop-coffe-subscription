import { notFound } from 'next/navigation'
import { getPublicOrg } from '../_lib/getPublicOrg'
import PublicSubscribeForm from '../_components/PublicSubscribeForm'

export const dynamic = 'force-dynamic'

export default async function PublicSubpathPage({ params }: { params: Promise<{ slug: string; subpath: string }> }) {
  const { slug, subpath } = await params
  const org = await getPublicOrg(slug, subpath)
  if (!org) notFound()

  return (
    <PublicSubscribeForm
      slug={slug}
      businessName={org.businessName}
      logoUrl={org.logoUrl}
      plans={org.plans}
    />
  )
}

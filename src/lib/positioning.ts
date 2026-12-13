export const engineeringPath = '/offers/forward-deployed-engineering'
export const roleTitle = 'Senior Forward-Deployed Engineer'
export const siteTitle = `Mohamed Gaafar — ${roleTitle}`
export const description =
  'Mohamed Gaafar is a senior forward-deployed engineer building internal tools, AI agents and pilot-ready MVPs with operations teams.'

// Existing Payload installations still have the original seed values. Preserve editorial overrides.
export function positioning(settings?: {
  roleTitle?: string | null
  siteTitle?: string | null
  description?: string | null
} | null) {
  const legacyRole = 'AI Engineer & Fractional CTO'
  const legacyDescription = 'AI engineer and fractional CTO. I build production RAG platforms, voice AI agents, and workflow automation, and run engineering for founders who need technical leadership without a full-time hire.'
  return {
    role: settings?.roleTitle && settings.roleTitle !== legacyRole ? settings.roleTitle : roleTitle,
    title: settings?.siteTitle && settings.siteTitle !== `Mohamed Gaafar — ${legacyRole}` ? settings.siteTitle : siteTitle,
    description: settings?.description && settings.description !== legacyDescription ? settings.description : description,
  }
}

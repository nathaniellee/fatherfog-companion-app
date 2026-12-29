import { type ReactNode, useId } from 'react'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

interface SectionCardProps {
  /** Centered heading that also names the section. Omit for an untitled card. */
  title?: string
  children: ReactNode
}

/** A card holding one section of a view. */
export function SectionCard({ title, children }: SectionCardProps) {
  const headingId = useId()
  return (
    <Card
      variant="outlined"
      component={title ? 'section' : 'div'}
      aria-labelledby={title ? headingId : undefined}
    >
      {/* MUI pads the last CardContent more at the bottom; keep it even. */}
      <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
        <Stack spacing={1.5}>
          {title && (
            <Typography id={headingId} component="h3" sx={{ fontWeight: 'fontWeightBold', textAlign: 'center' }}>
              {title}
            </Typography>
          )}
          {children}
        </Stack>
      </CardContent>
    </Card>
  )
}

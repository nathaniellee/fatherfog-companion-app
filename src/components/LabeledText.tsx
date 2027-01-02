import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

/** Read-only text beneath its label. */
export function LabeledText({ label, value }: { label: string; value: string }) {
  return (
    <Stack component="dl" spacing={0.25} sx={{ m: 0 }}>
      <Typography component="dt" sx={{ fontWeight: 'fontWeightBold' }}>
        {label}
      </Typography>
      <Typography component="dd" sx={{ m: 0, overflowWrap: 'anywhere' }}>
        {value}
      </Typography>
    </Stack>
  )
}

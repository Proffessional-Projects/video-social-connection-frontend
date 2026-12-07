import Typography from '@/components/core/Typography'

interface InstagramPreviewProps {
  thumbnail?: string
  url?: string
  strings: {
    watchOnInstagram: string
    instagramPreviewMessage: string
  }
}

const InstagramPreview = ({
  thumbnail,
  url,
  strings: s
}: InstagramPreviewProps) => (
  <div className="flex aspect-video flex-col items-center justify-center gap-4 rounded-lg bg-zinc-800 p-6">
    {thumbnail && (
      <img
        src={thumbnail}
        alt=""
        className="max-h-32 w-auto rounded-lg object-contain"
      />
    )}
    <div className="text-center">
      <Typography variant="subtitle" className="mb-2 text-gray-400">
        {s.instagramPreviewMessage}
      </Typography>
      {url && (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg bg-orange-500/20 px-4 py-2 text-sm font-medium text-orange-500 hover:bg-orange-500/30"
          aria-label={s.watchOnInstagram}
        >
          {s.watchOnInstagram}
        </a>
      )}
    </div>
  </div>
)

export default InstagramPreview

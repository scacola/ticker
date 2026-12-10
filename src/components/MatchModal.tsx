import { motion } from 'motion/react'
import { Badge } from '@astryxdesign/core/Badge'
import { Button } from '@astryxdesign/core/Button'
import { Heading } from '@astryxdesign/core/Heading'
import { Text } from '@astryxdesign/core/Text'
import { compatibility } from '../lib/compat'
import type { Profile } from '../lib/types'
import { StockAvatar } from './StockAvatar'

function Person({ p, from }: { p: Profile; from: -1 | 1 }) {
  return (
    <motion.div
      initial={{ x: from * 24, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26, delay: 0.1 }}
      className="flex min-w-0 flex-col items-center gap-2"
    >
      <StockAvatar holdings={p.holdings} size={96} name={p.nickname} />
      <Text type="supporting" color="secondary" maxLines={1}>
        {p.nickname}
      </Text>
    </motion.div>
  )
}

export function MatchModal({ me, other, onClose, onMessage }: { me: Profile; other: Profile; onClose: () => void; onMessage?: () => void }) {
  const { score, reason } = compatibility(me, other)
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-label="It's a match"
      className="fixed inset-0 z-50 flex items-center justify-center bg-overlay px-4 backdrop-blur-sm"
    >
      <motion.div
        initial={{ y: 16, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 16, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="flex w-full max-w-sm flex-col items-center gap-5 rounded-xl border border-border bg-surface p-6 text-center shadow-lg"
      >
        <div className="flex flex-col items-center gap-1.5">
          <Heading level={2} justify="center">
            It's a match
          </Heading>
          <Text as="p" type="body" color="secondary" justify="center">
            You and {other.nickname} balance each other out.
          </Text>
        </div>

        <div className="flex items-center justify-center gap-6">
          <Person p={me} from={-1} />
          <Person p={other} from={1} />
        </div>

        <div className="flex flex-col items-center gap-2">
          <Badge variant="neutral" label={`${score}% compatible`} />
          <Text as="p" type="supporting" color="secondary" justify="center">
            {reason}
          </Text>
        </div>

        <div className="flex w-full flex-col gap-2">
          {onMessage && <Button label="Send a message" variant="primary" size="lg" width="100%" onClick={onMessage} />}
          <Button label="Keep swiping" variant={onMessage ? 'secondary' : 'primary'} size="lg" width="100%" onClick={onClose} />
        </div>
      </motion.div>
    </motion.div>
  )
}

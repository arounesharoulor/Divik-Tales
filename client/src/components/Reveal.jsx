import { motion } from 'framer-motion';

export default function Reveal({
  children,
  className = '',
  delay = 0,
  direction = 'up',
}) {
  const initialOffsets = {
    up: { y: 36, x: 0, rotateX: 8, scale: 0.96 },
    down: { y: -36, x: 0, rotateX: -8, scale: 0.96 },
    left: { x: 44, y: 0, rotateY: -6, scale: 0.97 },
    right: { x: -44, y: 0, rotateY: 6, scale: 0.97 },
    scale: { x: 0, y: 18, scale: 0.92 },
  }[direction] || { y: 36, x: 0, rotateX: 8, scale: 0.96 };

  return (
    <motion.div
      initial={{
        opacity: 0,
        filter: 'blur(5px)',
        ...initialOffsets,
      }}
      whileInView={{
        opacity: 1,
        x: 0,
        y: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        filter: 'blur(0px)',
      }}
      viewport={{ once: false, amount: 0.12 }}
      transition={{
        type: 'spring',
        stiffness: 75,
        damping: 18,
        mass: 0.9,
        delay: delay / 1000,
      }}
      style={{ transformPerspective: 1000 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

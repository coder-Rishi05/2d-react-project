// CatchGame.jsx
import { useEffect, useRef, useState, useCallback } from "react";
import { Stage, Layer, Circle, Rect, Text } from "react-konva";
import gsap from "gsap";

const W = 560,
  H = 380;
const PADDLE_W = 90,
  PADDLE_H = 12,
  PADDLE_Y = H - 30;
const BALL_R = 12;

export default function FirstGame() {
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameState, setGameState] = useState("idle"); // idle | playing | dead

  // refs — inke changes se re-render nahi hoga
  const ballPos = useRef({ x: W / 2, y: 80 });
  const ballVel = useRef({ vx: 200, vy: 200 });
  const paddleX = useRef(W / 2);
  const ballRef = useRef(null);
  const paddleRef = useRef(null);
  const rafRef = useRef(null);
  const scoreRef = useRef(0);
  const livesRef = useRef(3);

  const getSpeed = () => 1 + Math.floor(scoreRef.current / 5) * 0.3;

  const launchBall = useCallback(() => {
    ballPos.current = {
      x: 80 + Math.random() * (W - 160),
      y: 60,
    };

    const spd = getSpeed();
    const angle = Math.PI / 6 + Math.random() * ((Math.PI * 2) / 3);
    const speed = 180 + spd * 60;

    ballVel.current = {
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
    };
  }, []);

  const gameLoop = useCallback(() => {
    const dt = 1 / 60;
    const pos = ballPos.current;
    const vel = ballVel.current;

    pos.x += vel.vx * dt;
    pos.y += vel.vy * dt;

    // wall bounce
    if (pos.x - BALL_R < 0) {
      pos.x = BALL_R;
      vel.vx *= -1;
    }
    if (pos.x + BALL_R > W) {
      pos.x = W - BALL_R;
      vel.vx *= -1;
    }
    if (pos.y - BALL_R < 0) {
      pos.y = BALL_R;
      vel.vy *= -1;
    }

    // paddle collision
    const px = paddleX.current - PADDLE_W / 2;
    if (
      pos.y + BALL_R >= PADDLE_Y &&
      pos.y + BALL_R <= PADDLE_Y + PADDLE_H + 6 &&
      pos.x >= px &&
      pos.x <= px + PADDLE_W &&
      vel.vy > 0
    ) {
      vel.vy *= -1;
      pos.y = PADDLE_Y - BALL_R;

      // angle based on where ball hits paddle
      const hitOffset = (pos.x - paddleX.current) / (PADDLE_W / 2);
      vel.vx = hitOffset * 220 * getSpeed();

      scoreRef.current += 1;
      setScore(scoreRef.current);

      // GSAP — paddle flash using Konva ref
      if (paddleRef.current) {
        gsap.to(paddleRef.current, {
          scaleX: 1.1,
          duration: 0.08,
          yoyo: true,
          repeat: 1,
          ease: "power2.out",
        });
      }
    }

    // ball missed
    if (pos.y - BALL_R > H) {
      livesRef.current -= 1;
      setLives(livesRef.current);

      if (livesRef.current <= 0) {
        setGameState("dead");
        return;
      }

      // GSAP — ball respawn animation
      setTimeout(() => {
        launchBall();
        if (ballRef.current) {
          gsap.fromTo(
            ballRef.current,
            { opacity: 0, scaleX: 0, scaleY: 0 },
            {
              opacity: 1,
              scaleX: 1,
              scaleY: 1,
              duration: 0.4,
              ease: "back.out(2)",
            },
          );
        }
      }, 500);
      return;
    }

    // Konva node ko manually update karo
    if (ballRef.current) {
      ballRef.current.x(pos.x);
      ballRef.current.y(pos.y);
      ballRef.current.getLayer()?.batchDraw();
    }

    rafRef.current = requestAnimationFrame(gameLoop);
  }, [launchBall]);

  const startGame = () => {
    scoreRef.current = 0;
    livesRef.current = 3;
    setScore(0);
    setLives(3);
    setGameState("playing");
    launchBall();

    // GSAP — ball entry animation
    if (ballRef.current) {
      gsap.fromTo(
        ballRef.current,
        { opacity: 0, scaleX: 0, scaleY: 0 },
        {
          opacity: 1,
          scaleX: 1,
          scaleY: 1,
          duration: 0.5,
          ease: "back.out(2)",
        },
      );
    }
  };

  useEffect(() => {
    if (gameState === "playing") {
      rafRef.current = requestAnimationFrame(gameLoop);
    }
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [gameState, gameLoop]);

  const handleMouseMove = (e) => {
    const stage = e.target.getStage();
    const pos = stage.getPointerPosition();
    paddleX.current = Math.max(PADDLE_W / 2, Math.min(W - PADDLE_W / 2, pos.x));
    if (paddleRef.current) {
      paddleRef.current.x(paddleX.current - PADDLE_W / 2);
      paddleRef.current.getLayer()?.batchDraw();
    }
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 12,
      }}
    >
      <div style={{ display: "flex", gap: 24, fontSize: 14 }}>
        <span>
          Score: <b>{score}</b>
        </span>
        <span>Lives: {"❤️ ".repeat(lives) || "💀"}</span>
        <span>
          Speed: <b>{(1 + Math.floor(score / 5) * 0.3).toFixed(1)}x</b>
        </span>
      </div>

      <Stage
        width={W}
        height={H}
        style={{ background: "#0f1117", borderRadius: 8 }}
        onMouseMove={handleMouseMove}
      >
        <Layer>
          {/* Ball */}
          <Circle
            ref={ballRef}
            x={ballPos.current.x}
            y={ballPos.current.y}
            radius={BALL_R}
            fill="#6399ff"
            shadowBlur={18}
            shadowColor="#6399ff"
            visible={gameState === "playing"}
          />

          {/* Paddle */}
          <Rect
            ref={paddleRef}
            x={paddleX.current - PADDLE_W / 2}
            y={PADDLE_Y}
            width={PADDLE_W}
            height={PADDLE_H}
            fill="#5dcaa5"
            cornerRadius={6}
            shadowBlur={10}
            shadowColor="#5dcaa5"
            visible={gameState === "playing"}
          />

          {/* Idle / Game Over screen */}
          {gameState !== "playing" && (
            <>
              <Rect x={0} y={0} width={W} height={H} fill="rgba(0,0,0,0.7)" />
              <Text
                x={0}
                y={H / 2 - 50}
                width={W}
                text={gameState === "dead" ? "Game Over!" : "Catch the Ball"}
                fontSize={28}
                fill="white"
                align="center"
              />
              <Text
                x={0}
                y={H / 2}
                width={W}
                text={
                  gameState === "dead"
                    ? `Final Score: ${score}`
                    : "Move mouse to control paddle"
                }
                fontSize={16}
                fill="rgba(255,255,255,0.6)"
                align="center"
              />
              <Rect
                x={W / 2 - 60}
                y={H / 2 + 40}
                width={120}
                height={36}
                fill="rgba(255,255,255,0.15)"
                cornerRadius={6}
                onClick={startGame}
              />
              <Text
                x={W / 2 - 60}
                y={H / 2 + 49}
                width={120}
                text={gameState === "dead" ? "Play Again" : "Start"}
                fontSize={15}
                fill="white"
                align="center"
                onClick={startGame}
              />
            </>
          )}
        </Layer>
      </Stage>
    </div>
  );
}

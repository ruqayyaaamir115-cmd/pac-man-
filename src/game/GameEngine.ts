import { Direction, MAP, TILE_SIZE, COLORS } from "./constants";

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private animationId: number | null = null;
  
  public score = 0;
  public lives = 3;
  public gameOver = false;
  public gameWon = false;
  public pilled = false;
  private pillTimer = 0;

  private pacman = {
    x: 0,
    y: 0,
    dir: Direction.NONE,
    nextDir: Direction.NONE,
    frame: 0,
    speed: 2
  };

  private ghosts: {
    x: number;
    y: number;
    dir: Direction;
    color: string;
    scared: boolean;
    speed: number;
  }[] = [];

  private maze: string[][] = [];
  private pelletsRemaining = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d")!;
    this.reset();
  }

  public reset() {
    this.maze = MAP.map(row => row.split(""));
    this.score = 0;
    this.lives = 3;
    this.gameOver = false;
    this.gameWon = false;
    this.pilled = false;
    this.pillTimer = 0;
    this.pelletsRemaining = 0;
    this.ghosts = [];

    for (let y = 0; y < this.maze.length; y++) {
      for (let x = 0; x < this.maze[y].length; x++) {
        if (this.maze[y][x] === "." || this.maze[y][x] === "*") {
          this.pelletsRemaining++;
        }
      }
    }

    this.pacman = {
      x: 14 * TILE_SIZE + TILE_SIZE / 2,
      y: 23 * TILE_SIZE + TILE_SIZE / 2,
      dir: Direction.NONE,
      nextDir: Direction.NONE,
      frame: 0,
      speed: 2
    };

    const ghostStarts = [
      { x: 13, y: 14 },
      { x: 14, y: 14 },
      { x: 15, y: 14 },
      { x: 14, y: 13 }
    ];

    COLORS.GHOSTS.forEach((color, i) => {
      this.ghosts.push({
        x: ghostStarts[i].x * TILE_SIZE + TILE_SIZE / 2,
        y: ghostStarts[i].y * TILE_SIZE + TILE_SIZE / 2,
        dir: Direction.LEFT,
        color: color,
        scared: false,
        speed: 1.5
      });
    });
  }

  public start() {
    if (this.animationId) cancelAnimationFrame(this.animationId);
    const loop = () => {
      this.update();
      this.draw();
      if (!this.gameOver && !this.gameWon) {
        this.animationId = requestAnimationFrame(loop);
      }
    };
    this.animationId = requestAnimationFrame(loop);
  }

  public stop() {
    if (this.animationId) cancelAnimationFrame(this.animationId);
  }

  public handleInput(key: string) {
    if (this.gameOver || this.gameWon) return;
    
    switch (key) {
      case "ArrowUp":
      case "w":
        this.pacman.nextDir = Direction.UP;
        break;
      case "ArrowDown":
      case "s":
        this.pacman.nextDir = Direction.DOWN;
        break;
      case "ArrowLeft":
      case "a":
        this.pacman.nextDir = Direction.LEFT;
        break;
      case "ArrowRight":
      case "d":
        this.pacman.nextDir = Direction.RIGHT;
        break;
    }
  }

  private update() {
    if (this.gameOver || this.gameWon) return;

    this.updatePacman();
    this.updateGhosts();
    this.checkCollisions();

    if (this.pilled) {
      this.pillTimer--;
      if (this.pillTimer <= 0) {
        this.pilled = false;
        this.ghosts.forEach(g => g.scared = false);
      }
    }
  }

  private updatePacman() {
    // Try to change direction
    if (this.pacman.nextDir !== this.pacman.dir) {
      if (this.canMove(this.pacman.x, this.pacman.y, this.pacman.nextDir)) {
        // Snap to grid if turning
        if (this.pacman.dir !== Direction.NONE) {
            const gridX = Math.round(this.pacman.x / TILE_SIZE) * TILE_SIZE + TILE_SIZE/2;
            const gridY = Math.round(this.pacman.y / TILE_SIZE) * TILE_SIZE + TILE_SIZE/2;
            if (Math.abs(this.pacman.x - gridX) < 4 && Math.abs(this.pacman.y - gridY) < 4) {
               this.pacman.x = gridX;
               this.pacman.y = gridY;
               this.pacman.dir = this.pacman.nextDir;
            }
        } else {
            this.pacman.dir = this.pacman.nextDir;
        }
      }
    }

    if (this.canMove(this.pacman.x, this.pacman.y, this.pacman.dir)) {
      if (this.pacman.dir === Direction.UP) this.pacman.y -= this.pacman.speed;
      if (this.pacman.dir === Direction.DOWN) this.pacman.y += this.pacman.speed;
      if (this.pacman.dir === Direction.LEFT) this.pacman.x -= this.pacman.speed;
      if (this.pacman.dir === Direction.RIGHT) this.pacman.x += this.pacman.speed;
      this.pacman.frame++;
    }

    // Teleport
    if (this.pacman.x < 0) this.pacman.x = this.canvas.width;
    if (this.pacman.x > this.canvas.width) this.pacman.x = 0;

    // Eat pellets
    const gx = Math.floor(this.pacman.x / TILE_SIZE);
    const gy = Math.floor(this.pacman.y / TILE_SIZE);
    
    if (this.maze[gy] && this.maze[gy][gx]) {
      const tile = this.maze[gy][gx];
      if (tile === ".") {
        this.maze[gy][gx] = " ";
        this.score += 10;
        this.pelletsRemaining--;
      } else if (tile === "*") {
        this.maze[gy][gx] = " ";
        this.score += 50;
        this.pelletsRemaining--;
        this.pilled = true;
        this.pillTimer = 600; // 10 seconds at 60fps
        this.ghosts.forEach(g => g.scared = true);
      }
    }

    if (this.pelletsRemaining === 0) {
      this.gameWon = true;
    }
  }

  private updateGhosts() {
    this.ghosts.forEach(ghost => {
      const speed = ghost.scared ? ghost.speed * 0.5 : ghost.speed;
      
      // Basic random movement at junctions
      const directions = [Direction.UP, Direction.DOWN, Direction.LEFT, Direction.RIGHT];
      const available = directions.filter(d => {
          // Don't reverse direction unless necessary
          if (directions.length > 1) {
              if (ghost.dir === Direction.UP && d === Direction.DOWN) return false;
              if (ghost.dir === Direction.DOWN && d === Direction.UP) return false;
              if (ghost.dir === Direction.LEFT && d === Direction.RIGHT) return false;
              if (ghost.dir === Direction.RIGHT && d === Direction.LEFT) return false;
          }
          return this.canMove(ghost.x, ghost.y, d);
      });

      // Change direction at grid centers
      const gridX = Math.floor(ghost.x / TILE_SIZE) * TILE_SIZE + TILE_SIZE/2;
      const gridY = Math.floor(ghost.y / TILE_SIZE) * TILE_SIZE + TILE_SIZE/2;

      if (Math.abs(ghost.x - gridX) < speed && Math.abs(ghost.y - gridY) < speed) {
          ghost.x = gridX;
          ghost.y = gridY;
          if (available.length > 0) {
              // If scared, pick a random direction away from pacman? 
              // For simplicity, just pick a random available direction
              ghost.dir = available[Math.floor(Math.random() * available.length)];
          } else {
              // If stuck (unlikely), reverse
             if (ghost.dir === Direction.UP) ghost.dir = Direction.DOWN;
             else if (ghost.dir === Direction.DOWN) ghost.dir = Direction.UP;
             else if (ghost.dir === Direction.LEFT) ghost.dir = Direction.RIGHT;
             else if (ghost.dir === Direction.RIGHT) ghost.dir = Direction.LEFT;
          }
      }

      if (ghost.dir === Direction.UP) ghost.y -= speed;
      if (ghost.dir === Direction.DOWN) ghost.y += speed;
      if (ghost.dir === Direction.LEFT) ghost.x -= speed;
      if (ghost.dir === Direction.RIGHT) ghost.x += speed;

       // Teleport
       if (ghost.x < 0) ghost.x = this.canvas.width;
       if (ghost.x > this.canvas.width) ghost.x = 0;
    });
  }

  private checkCollisions() {
    this.ghosts.forEach(ghost => {
      const dx = this.pacman.x - ghost.x;
      const dy = this.pacman.y - ghost.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < TILE_SIZE * 0.8) {
        if (ghost.scared) {
          this.score += 200;
          ghost.x = 14 * TILE_SIZE + TILE_SIZE / 2;
          ghost.y = 14 * TILE_SIZE + TILE_SIZE / 2;
          ghost.scared = false;
        } else {
          this.lives--;
          if (this.lives <= 0) {
            this.gameOver = true;
          } else {
            this.resetPositions();
          }
        }
      }
    });
  }

  private resetPositions() {
    this.pacman.x = 14 * TILE_SIZE + TILE_SIZE / 2;
    this.pacman.y = 23 * TILE_SIZE + TILE_SIZE / 2;
    this.pacman.dir = Direction.NONE;
    this.pacman.nextDir = Direction.NONE;

    const ghostStarts = [
        { x: 13, y: 14 },
        { x: 14, y: 14 },
        { x: 15, y: 14 },
        { x: 14, y: 13 }
    ];

    this.ghosts.forEach((ghost, i) => {
        ghost.x = ghostStarts[i].x * TILE_SIZE + TILE_SIZE / 2;
        ghost.y = ghostStarts[i].y * TILE_SIZE + TILE_SIZE / 2;
        ghost.dir = Direction.LEFT;
        ghost.scared = false;
    });
  }

  private canMove(x: number, y: number, dir: Direction): boolean {
    if (dir === Direction.NONE) return false;

    let nx = x;
    let ny = y;
    const padding = TILE_SIZE / 2 - 2;

    if (dir === Direction.UP) ny -= TILE_SIZE / 2;
    if (dir === Direction.DOWN) ny += TILE_SIZE / 2;
    if (dir === Direction.LEFT) nx -= TILE_SIZE / 2;
    if (dir === Direction.RIGHT) nx += TILE_SIZE / 2;

    const gx = Math.floor(nx / TILE_SIZE);
    const gy = Math.floor(ny / TILE_SIZE);

    if (!this.maze[gy] || !this.maze[gy][gx]) return true; // allow teleport edge

    const tile = this.maze[gy][gx];
    return tile !== "W" && tile !== "-";
  }

  private draw() {
    this.ctx.fillStyle = COLORS.BACKGROUND;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw Maze
    for (let y = 0; y < this.maze.length; y++) {
      for (let x = 0; x < this.maze[y].length; x++) {
        const tile = this.maze[y][x];
        const tx = x * TILE_SIZE;
        const ty = y * TILE_SIZE;

        if (tile === "W") {
          this.ctx.fillStyle = COLORS.WALL;
          this.ctx.beginPath();
          this.ctx.roundRect(tx + 2, ty + 2, TILE_SIZE - 4, TILE_SIZE - 4, 4);
          this.ctx.fill();
        } else if (tile === ".") {
          this.ctx.fillStyle = COLORS.PELLETS;
          this.ctx.beginPath();
          this.ctx.arc(tx + TILE_SIZE / 2, ty + TILE_SIZE / 2, 2, 0, Math.PI * 2);
          this.ctx.fill();
        } else if (tile === "*") {
          this.ctx.fillStyle = COLORS.POWER_PELLET;
          const pulse = Math.sin(Date.now() / 200) * 2 + 6;
          this.ctx.beginPath();
          this.ctx.arc(tx + TILE_SIZE / 2, ty + TILE_SIZE / 2, pulse, 0, Math.PI * 2);
          this.ctx.fill();
        }
      }
    }

    // Draw Pacman
    this.ctx.fillStyle = COLORS.PACMAN;
    this.ctx.beginPath();
    const mouth = Math.abs(Math.sin(this.pacman.frame / 5)) * 0.2;
    let startAngle = mouth * Math.PI;
    let endAngle = (2 - mouth) * Math.PI;

    if (this.pacman.dir === Direction.UP) { startAngle += 1.5 * Math.PI; endAngle += 1.5 * Math.PI; }
    if (this.pacman.dir === Direction.DOWN) { startAngle += 0.5 * Math.PI; endAngle += 0.5 * Math.PI; }
    if (this.pacman.dir === Direction.LEFT) { startAngle += 1.0 * Math.PI; endAngle += 1.0 * Math.PI; }

    this.ctx.moveTo(this.pacman.x, this.pacman.y);
    this.ctx.arc(this.pacman.x, this.pacman.y, TILE_SIZE / 2 - 2, startAngle, endAngle);
    this.ctx.fill();

    // Draw Ghosts
    this.ghosts.forEach(ghost => {
      this.ctx.fillStyle = ghost.scared ? "#3b5998" : ghost.color;
      this.ctx.beginPath();
      this.ctx.arc(ghost.x, ghost.y - 2, TILE_SIZE / 2 - 2, Math.PI, 0);
      this.ctx.lineTo(ghost.x + TILE_SIZE / 2 - 2, ghost.y + TILE_SIZE / 2 - 2);
      
      const feet = Math.sin(Date.now() / 100) * 2;
      for (let i = 0; i < 3; i++) {
          this.ctx.lineTo(ghost.x + (TILE_SIZE/2 - 2) - (i * (TILE_SIZE-4)/2), ghost.y + TILE_SIZE/2 - 2 + (i%2 === 0 ? feet : -feet));
      }

      this.ctx.lineTo(ghost.x - (TILE_SIZE / 2 - 2), ghost.y + TILE_SIZE / 2 - 2);
      this.ctx.fill();

      // Eyes
      this.ctx.fillStyle = "white";
      this.ctx.beginPath();
      this.ctx.arc(ghost.x - 4, ghost.y - 4, 3, 0, Math.PI * 2);
      this.ctx.arc(ghost.x + 4, ghost.y - 4, 3, 0, Math.PI * 2);
      this.ctx.fill();
      
      this.ctx.fillStyle = "black";
      this.ctx.beginPath();
      this.ctx.arc(ghost.x - 4, ghost.y - 4, 1.5, 0, Math.PI * 2);
      this.ctx.arc(ghost.x + 4, ghost.y - 4, 1.5, 0, Math.PI * 2);
      this.ctx.fill();
    });
  }

  public getGameState() {
      return {
          score: this.score,
          lives: this.lives,
          gameOver: this.gameOver,
          gameWon: this.gameWon
      };
  }
}

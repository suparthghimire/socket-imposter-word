export class Player {
  constructor(private readonly name: string, private readonly id: string) {}

  getName() {
    return this.name;
  }
  getId() {
    return this.id;
  }
}

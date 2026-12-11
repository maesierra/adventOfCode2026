export function arrayRange(start, stop, step = 1)  {
    return Array.from(
        { length: (stop - start) / step + 1 },
        (value, index) => start + index * step
    );
}

export class Neighbours {
    constructor() {
        this.left = undefined;
        this.right = undefined;
        this.top = undefined;
        this.bottom = undefined;
    }
    filter(callback) {
        const mapped = new Neighbours();
        ["left", "right", "top", "bottom"].forEach(direction => {
            const gridItem = this[direction];
            if (gridItem != undefined && callback(gridItem, direction)) {
                mapped[direction] = gridItem;
            }
        })
        return mapped;
    }
    available() {
        return ["left", "right", "top", "bottom"].filter(direction => {
            const item = this[direction];
            return item != undefined;
        });
    }

    unAvailable() {
        return ["left", "right", "top", "bottom"].filter(direction => {
            const item = this[direction];
            return item == undefined;
        });
    }

    forEach(callback) {
        ["left", "right", "top", "bottom"].forEach(direction => {
            callback(this[direction], direction)
        })
    }
    size()  {
        return ["left", "right", "top", "bottom"].reduce((sum, direction) => sum + (this[direction] ? 1 : 0), 0);
    }   
    /**
     * 
     * @param {GridItem} item 
     */ 
    directionOf(item) {
        for (const direction of ["left", "right", "top", "bottom"]) {
            if (this[direction].samePos(item)) {
                return direction;
            }
        }
        return undefined;
    }
}

export class GridItem {
    constructor(value, row, col) {
        this.value = value;
        this.row = row;
        this.col = col;
        this.neighbours = new Neighbours();
    }
    map(callback) {
        return new GridItem(callback(this.value, this.row, this.col), this.row, this.col);
    }
    samePos(other) {
        return this.row == other.row && this.col == other.col;
    }
    /**
     * 
     * @param {GridItem} other 
     */
    directionTo(other) {
        return this.neighbours.directionOf(other);
    }
}

export class Grid {

    constructor() {
        this.grid = [];
        this.nRows = 0;
        this.nCols = 0;
    }

    fromArray(array, itemBuilder) {
        let row = 0;        
        array.forEach((line) => {            
            if (!line.trim()) {
                return;
            }
            const rowItems = []
            Array.from(line).forEach((c, col) => {
                const item = new GridItem(itemBuilder(c), row, col);
                if (row != 0) {
                    const top = this.grid[row - 1][col];
                    if (top) {
                        item.neighbours.top = top;
                        top.neighbours.bottom = item;
                    }
                }
                if (col != 0) {
                    const left = rowItems[col - 1];
                    if (left) {
                        item.neighbours.left = left;
                        left.neighbours.right = item;
                    }
                }
                rowItems.push(item);
            })
            this.grid.push(rowItems);
            row++;
        });
        this.nRows = this.grid.length;
        this.nCols = this.grid[0].length;
    }

    fromBuffer(buffer,  itemBuilder) {        
        return this.fromArray(buffer.toString('utf8').split("\n"), itemBuilder);
    }

    get(row, col) {
        return this.grid[row][col];
    }

    forEach(c) {
        return this.grid.forEach(c);
    }

    traverse(callback) {
        this.grid.forEach((rowItems) => {
                rowItems.forEach((item)  => callback(item));
        });
    }

    print(callback) {
        this.grid.forEach((rowItems) => {
                console.log(rowItems.map((item)  => callback(item)).join(""));
        });
    }

    isTop(row, col) {
        return row == 0;
    }
    isLeft(row, col) {
        return col == 0;
    }
    isBottom(row, col) {
        return row == this.nRows - 1;
    }
    isRight(row, col) {
        return col == this.nCols - 1;
    }

    topLeft() {
        return this.grid[0][0];
    }
    topRight() {
        return this.grid[0][this.nCols - 1];
    }
    bottomLeft() {
        return this.grid[this.nRows - 1][0];
    }
    bottomRight() {
        return this.grid[this.nRows - 1][this.nCols - 1];
    }
}
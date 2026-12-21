export function arrayRange(start, stop, step = 1)  {
    return Array.from(
        { length: (stop - start) / step + 1 },
        (value, index) => start + index * step
    );
}

export class Neighbours {
    /**
     * 
     * @param {GridItem} item 
     */
    constructor(item=undefined) {
        this.left = undefined;
        this.right = undefined;
        this.top = undefined;
        this.bottom = undefined;
        this.item = item
    }
    filter(callback) {
        const mapped = new Neighbours(this.item);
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
    static directions() {
        return ["left", "right", "top", "bottom"];
    }
    static oposite(direction) {
        switch(direction) {
            case "left": return "right";
            case "right": return "left";
            case "top": return "bottom";
            case "bottom": return "top";
        }
    }
}

export class GridItem {
    constructor(value, row, col) {
        this.value = value;
        this.row = row;
        this.col = col;
        this.neighbours = new Neighbours(this);
        this.grid = undefined;
    }
    map(callback) {
        const other = new GridItem(callback(this.value, this.row, this.col), this.row, this.col);
        other.grid = this.grid;
        return other;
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

    key() {
        return GridPosition.toString(this);        
    }    

    isBorder() {
         return (
            this.isTopBorder() || 
            this.isLeftBorder() ||  
            this.isBottomBorder()  || 
            this.isRightBorder());

    }

    manhatanDistance(other) {
        return Math.abs(this.row - other.row) + Math.abs(this.col - other.col)
    }

    isRightBorder() {
        return this.col == this.grid.nCols - 1;
    }

    isBottomBorder() {
        return this.row == this.grid.nRows - 1;
    }

    isLeftBorder() {
        return this.col == 0;
    }

    isTopBorder() {
        return this.row == 0;
    }
    position() {
        return [this.row, this.col];
    }
}

export class Grid {

    constructor() {
        this.grid = [];
        this.nRows = 0;
        this.nCols = 0;
    }
    fromArray(array, itemBuilder = undefined)  {
        if (itemBuilder == undefined) {
            itemBuilder = (c) => c;
        }
        let row = 0;        
        array.forEach((line) => {            
            if (typeof line == 'string' && !line.trim()) {
                return;
            }
            const rowItems = []
            const items = typeof line == 'string' ? Array.from(line) : line;
            items.forEach((c, col) => {
                const item = new GridItem(itemBuilder(c), row, col);
                item.grid = this;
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
        this.nCols = this.grid[0].length;
        this.nRows = this.grid.length;
    }

    clone(mapFunction = null) {
        let grid = new Grid();
        grid.fromArray(this.grid, i => {
            return mapFunction ? mapFunction(i.value) : i.value
        });
        return grid;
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

    print(callback = null)  {
        if (!callback) {
            callback = (i) => i.value;
        }
        this.grid.forEach((rowItems) => {
                console.log(rowItems.map((item)  => callback(item)).join(""));
        });
    }

    toString(callback = null)  {
        if (!callback) {
            callback = (i) => i.value;
        }
        return this.grid.map((rowItems) => {
                return rowItems.map((item)  => callback(item)).join("");
        }).join("\n");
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

export class GridPosition {
    constructor(row, col) {
        this.row = row;
        this.col = col;
    }
    static toString(item) {
        let row;
        let col;
        if (item instanceof Array) {
            [row, col] = item;
        } else if (item instanceof Object) {
            row = item.row;
            col = item.col;
        } 
        return `${row},${col}`;
    }
}
/* ========================================== */
/* EDITOR HISTORY                             */
/* ========================================== */

export class History
{
    /* Previous Changes */
    past = [];

    /* Reverted Changes */
    future = [];


    /* Save Editor Change */
    save(before, after)
    {
        /* Ignore Unchanged Levels */
        if (before === JSON.stringify(after))
        {
            return;
        }


        /* Store Previous Level */
        this.past.push(before);


        /* Limit History to 40 Changes */
        if (this.past.length > 40)
        {
            this.past.shift();
        }


        /* Clear Redo History */
        this.future = [];
    }


    /* Undo or Redo Changes */
    move(level, redo)
    {
        /* Select History Direction */
        const [from, to] = redo
            ? [this.future, this.past]
            : [this.past, this.future];


        /* Ignore Empty History */
        if (!from.length)
        {
            return level;
        }


        /* Preserve Current Level */
        to.push(JSON.stringify(level));


        /* Restore Previous Level */
        return JSON.parse(from.pop());
    }
}
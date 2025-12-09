class AppFeature {
    constructor(query, queryStr) {
        this.query = query;
        this.queryStr = queryStr;
    }

    filter() {
        let queryString = JSON.stringify(this.queryStr);
        queryString = queryString.replace(/\b(gte|gt|lte|lt)\b/g, (match) =>
            `$${match}`
        );

        const queryObj = JSON.parse(queryString);
        this.query = this.query.find(queryObj);
        return this;
    }

    sort() {
        // SORTING LOGIC
        if (this.queryStr.sort) {
            let sortBy = this.queryStr.sort.split(',').join(' ');
            // console.log(sortBy);
            this.query = this.query.sort(sortBy);
        } else {
            this.query = this.query.sort('-name');
        }

        return this;
    }

    limitFields() {
        // FIELD LIMITING
        if (this.queryStr.fields) {
            const fields = this.queryStr.fields.split(',').join(' ');
            this.query = this.query.select(fields);
        } else {
            this.query = this.query.select('-__v')
        }

        return this;
    }

    paginate() {
        // PAGINATION
        const page = this.queryStr.page * 1 || 1;
        const limit = this.queryStr.limit * 1 || 10;

        const skip = (page - 1) * limit;
        this.query = this.query.skip(skip).limit(limit);

        // if (req.query.page) {
        //     const moviesCount = await Movie.countDocuments();
        //     if (skip >= moviesCount) {
        //         throw new Error('Page is not found!');
        //     }
        // }

        return this;
    }
}

module.exports = AppFeature;
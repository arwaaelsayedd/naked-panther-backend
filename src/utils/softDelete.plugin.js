// Adds isDeleted to a schema and hides deleted documents from every query.
// To see them too: Model.find().setOptions({withDeleted:true})
module.exports=(mySchema)=>{
    mySchema.add({
        isDeleted:{type:Boolean,default:false},
        deletedAt:{type:Date,default:null}
    });

    mySchema.pre(/^(find|count|distinct|update|replace|delete)/,{query:true,document:false},function(){
        if(!this.getOptions().withDeleted) this.where({isDeleted:false});
    });

    mySchema.pre('aggregate',function(){
        if(!this.options.withDeleted) this.pipeline().unshift({$match:{isDeleted:false}});
    });

    mySchema.methods.softDelete=function(myOptions={}){
        this.isDeleted=true;
        this.deletedAt=new Date();
        return this.save(myOptions);
    };

    mySchema.statics.softDeleteMany=function(myFilter,myOptions={}){
        return this.updateMany(myFilter,{$set:{isDeleted:true,deletedAt:new Date()}},myOptions);
    };
};

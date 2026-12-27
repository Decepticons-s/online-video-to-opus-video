import json,os
from collections import OrderedDict as D
zh=[("这不是心跳，是几万颗 AI 芯片在用电。",),("一会儿全冲上去，一会儿全掉下来。",),("电够用，还怕什么？",),("训练大模型时，几万颗芯片步调一致。",),("一起算一小段，再一起停下来，互相对答案。",),("算的时候用足电，对答案时，电就掉下去。",),("几秒一个来回，一抖就是几十兆瓦。",),
("一座城市不会这样。有人开灯，有人关灯，正好抵掉。",),("电网存不下多少电：用多少，就得当场发多少。",),("用电一抖，发电机也得跟着使劲、松劲。",),("就像推秋千，节拍要是对上了，会越晃越大。",),("一下子全停，也很麻烦。",),
("2024 年在美国，六十个数据中心，几乎同时断开。","二零二四年在美国，六十个数据中心，几乎同时断开。"),("电网上，一下少了 1500 兆瓦。","电网上，一下少了一千五百兆瓦。"),
("最笨的办法：该歇的时候，让芯片空算，白烧电。",),("英伟达的新电源，一半的体积装了电容。",),("低的时候充电，高的时候放出来。",),("它说，电网看到的高峰，矮了三成。",),("机房门口，还会放上成排的大电池。",),("怕的不是多，是一齐抖。",)]
en=["This isn't a heartbeat. It's tens of thousands of AI chips, drawing power.","All up together. Then all down together.","There's enough power. So what's wrong?","To train a big model, the chips all move in step.","They compute together, then stop together to compare answers.","Computing takes full power. Comparing takes far less.","Every few seconds, the load swings by tens of megawatts.","A city doesn't do this. Some lights go on, others go off, and it evens out.","The grid stores very little. What you use has to be made right then.","So when the load shakes, the generators have to push and ease off with it.","It's like pushing a swing. Hit the right rhythm, and it goes higher and higher.","Stopping all at once is trouble too.","In 2024, sixty data centers in Virginia dropped off the grid, almost together.","Fifteen hundred megawatts, gone at once.","The crude fix: when the chips rest, make them do fake math, and burn the power anyway.","Nvidia's new power supply gives half its space to capacitors.","They fill up in the dips, and give it back at the peaks.","Nvidia says the peak the grid sees drops by thirty percent.","Data centers are adding rows of big batteries, too.","It's not how much. It's all at once."]
z=[]
for i,l in enumerate(zh):
    d=D(id=f'L{i+1}',text=l[0]); 
    if len(l)>1: d['say']=l[1]
    z.append(d)
json.dump(z,open(os.environ['Z']+'/voice/lines.json','w'),ensure_ascii=False,indent=1); json.dump([D(id=f'L{i+1}',text=l) for i,l in enumerate(en)],open(os.environ['E']+'/voice/lines.json','w'),ensure_ascii=False,indent=1)

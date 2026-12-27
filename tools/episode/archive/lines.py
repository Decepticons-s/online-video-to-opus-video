import json,os
Z,E=os.environ['Z'],os.environ['E']
zh=[("这水 45 度，比泡澡水还烫。","这水四十五度，比泡澡水还烫。"),("可它，正用来给 AI 芯片降温。",),("水是热的，怎么降温？",),
("先看有多热。这样一柜芯片，要用 120 千瓦。","先看有多热。这样一柜芯片，要用一百二十千瓦。"),("等于六十只电水壶，一起烧水。",),
("用风吹？空气太稀，带不走多少热。",),("同样一升，水带走的热，是空气的三千多倍。",),
("那就把水送到芯片上：一块铜板，里面全是细水道。",),("水进去 45 度，出来 55 度，热就跟着走了。","水进去四十五度，出来五十五度，热就跟着走了。"),
("热只认一个方向：从烫的，流向凉的。",),("芯片比水烫，水又比室外的空气烫。",),("一级一级，热自己就流出去了。",),
("以前的水，要先冻到 7 度。","以前的水，要先冻到七度。"),("水比室外还凉，热就困在里面，只能靠制冷机往外搬。",),("有的机房，三成多的电，都花在制冷上。",),
("英伟达说，水温抬到 45 度，很多地方就不用制冷机了。","英伟达说，水温抬到四十五度，很多地方就不用制冷机了。"),("最热的那几天，可能还得开。",),
("微软还在试：把水道，直接刻进芯片背面。",),("水不用冰，比芯片凉，就够。",)]
en=["This water is 45 degrees Celsius. Hotter than a hot tub.","And it's here to cool an AI chip.","The water is hot. So how does it cool?",
"How hot is the job? One rack like this draws 120 kilowatts.","That's sixty big kettles, boiling at once.",
"Use a fan? Air is too thin to carry that much heat.","Liter for liter, water carries over three thousand times more.",
"So bring the water to the chip: a copper plate, full of tiny channels.","It goes in at 45 and comes out at 55. The heat leaves with it.",
"Heat only goes one way: from hotter to cooler.","The chip is hotter than the water. The water is hotter than the air outside.","So step by step, the heat flows out on its own.",
"The old way chilled the water to 7 degrees first.","That's colder than the outdoors, so the heat is trapped. A chiller has to haul it out.","In some data centers, cooling takes over thirty percent of the power.",
"Nvidia says that at 45 degrees, many places can skip the chiller.","The hottest few days may still need one.",
"Microsoft is testing the next step: channels cut into the chip itself.","It doesn't have to be cold. Just cooler than the chip."]
json.dump([dict(id=f'L{i+1}',text=x[0],**({'say':x[1]} if len(x)>1 else {})) for i,x in enumerate(zh)],open(Z+'/voice/lines.json','w'),ensure_ascii=False,indent=1)
json.dump([dict(id=f'L{i+1}',text=x) for i,x in enumerate(en)],open(E+'/voice/lines.json','w'),ensure_ascii=False,indent=1)

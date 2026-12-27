export const examples={
 stripe:`loom 4
yarn brick #bb4c39
yarn indigo #343053
yarn oat #f1d59f
thread 3 brick 1 2 3 4
thread 2 indigo 1 2 3 4
thread 3 brick 1 2 3 4
repeat 32 shift 1
  pick oat 1 2
end
limit 3`,
 point:`loom 4
yarn lake #1d554d
yarn flax #e6d092
yarn ink #402e4d
thread 5 lake 1 2 3 4 3 2
repeat 5
  pick flax 1 2
  pick flax 2 3
  pick flax 3 4
  pick ink 1 4
  pick flax 3 4
  pick flax 2 3
end
limit 4`,
 gingham:`loom 2
yarn cream #f4dfbe
yarn rose #9b334d
repeat 4
  thread 2 cream 1 2
  thread 2 rose 1 2
end
repeat 4
  repeat 2
    pick cream 1
    pick cream 2
  end
  repeat 2
    pick rose 1
    pick rose 2
  end
end
limit 1`,
 reverse:`loom 5
yarn ash #ddd1c0
yarn ink #22334a
yarn red #b83613
thread 3 ash 1 2 3 4 5
thread 1 red 1 2 3 4 5
thread 3 ash 1 2 3 4 5
repeat 35 shift -2
  pick ink 1 3
end
limit 2`
}
